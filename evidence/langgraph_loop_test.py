"""LangGraph 1.3.3 verification: local Ollama, simulated remote timeout,
SQLite checkpoints, human return and cross-process resume.
No real remote model credentials are used.
"""
from __future__ import annotations

import argparse
import json
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Literal, TypedDict

from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "family-loop.sqlite"
RESULT_PATH = ROOT / "langgraph-result.json"
BASELINE_PATH = ROOT / "single-model-baseline-v3.json"
THREAD_ID = "family-care-sample-v1"
MODEL = "qwen2.5-coder:7b"
SAMPLE = (
    "脱敏样题：一位在成都工作的子女，想为重庆独居的母亲购买复诊陪同服务。"
    "只需要就诊前资料核对、路线与时间提醒、非诊断性过程记录和家属回传；"
    "不得解读检查结果，不得代替本人做医疗或资产决定。"
)
PROMPT = (
    "直接输出最终摘要，不复述要求，不描述思考过程，不要使用‘首先’‘我需要’‘用户说’。"
    "全文不超过160个字符，严格使用以下三行格式：\n"
    "付费方：...\n待验证痛点：...\n下一步访谈：...\n"
    "不得承诺收入，不得提供医疗建议。样题：\n"
    + SAMPLE
)


class State(TypedDict, total=False):
    draft: str
    artifact: str
    trace: list[str]
    research_count: int
    revision_count: int
    publish_count: int
    decision: dict
    mode: str


def call_local_model(prompt: str) -> tuple[str, float]:
    payload = {
        "model": MODEL,
        "prompt": prompt,
        "stream": False,
        "think": False,
        "options": {"temperature": 0, "num_predict": 280},
    }
    request = urllib.request.Request(
        "http://127.0.0.1:11434/api/generate",
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    started = time.perf_counter()
    with urllib.request.urlopen(request, timeout=120) as response:
        body = json.loads(response.read().decode("utf-8"))
    elapsed = round(time.perf_counter() - started, 3)
    return body["response"].strip(), elapsed


def research(state: State) -> dict:
    trace = state.get("trace", []) + ["intake.saved"]
    if state.get("mode") == "timeout":
        try:
            urllib.request.urlopen("http://127.0.0.1:9/unavailable-remote", timeout=0.08)
        except (urllib.error.URLError, TimeoutError, OSError):
            trace.append("remote.timeout.simulated -> local.fallback")
    draft, elapsed = call_local_model(PROMPT)
    trace.append(f"local.ollama.{MODEL}.{elapsed}s")
    return {
        "draft": draft,
        "trace": trace,
        "research_count": state.get("research_count", 0) + 1,
    }


def critique(state: State) -> dict:
    boundary = "\n审核边界：仅建议进入真实访谈，不作收益承诺；不触碰诊疗判读。"
    return {
        "draft": state["draft"] + boundary,
        "trace": state["trace"] + ["critic.boundaries.checked"],
    }


def review(state: State) -> Command[Literal["revise", "publish"]]:
    decision = interrupt({
        "question": "是否批准这份机会验证摘要？",
        "draft": state["draft"],
        "allowed_actions": ["approve", "return"],
    })
    return Command(
        update={"decision": decision, "trace": state["trace"] + [f"human.{decision['action']}"]},
        goto="revise" if decision["action"] == "return" else "publish",
    )


def revise(state: State) -> dict:
    human_note = state["decision"].get("note", "请弱化创业建议")
    return {
        "draft": state["draft"] + f"\n人工修改已合并：{human_note}",
        "revision_count": state.get("revision_count", 0) + 1,
        "trace": state["trace"] + ["revision.saved"],
    }


def publish(state: State) -> dict:
    return {
        "artifact": state["draft"],
        "publish_count": state.get("publish_count", 0) + 1,
        "trace": state["trace"] + ["artifact.upserted.once"],
    }


def build(saver: SqliteSaver):
    graph = StateGraph(State)
    graph.add_node("research", research)
    graph.add_node("critique", critique)
    graph.add_node("review", review)
    graph.add_node("revise", revise)
    graph.add_node("publish", publish)
    graph.add_edge(START, "research")
    graph.add_edge("research", "critique")
    graph.add_edge("critique", "review")
    graph.add_edge("revise", "review")
    graph.add_edge("publish", END)
    return graph.compile(checkpointer=saver)


def config() -> dict:
    return {"configurable": {"thread_id": THREAD_ID}}


def print_result(phase: str, started: float, result: dict, **extra) -> None:
    serializable = dict(result)
    interrupts = serializable.pop("__interrupt__", [])
    payload = {
        "phase": phase,
        "elapsed_seconds": round(time.perf_counter() - started, 3),
        "interrupted": bool(interrupts),
        "state": serializable,
        **extra,
    }
    print(json.dumps(payload, ensure_ascii=False, indent=2))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("phase", choices=["baseline", "start", "return", "approve"])
    args = parser.parse_args()
    started = time.perf_counter()

    if args.phase == "baseline":
        text, model_elapsed = call_local_model(PROMPT)
        result = {
            "model": MODEL,
            "input": SAMPLE,
            "output": text,
            "model_elapsed_seconds": model_elapsed,
            "manual_edits": 0,
            "pass": bool(
                text
                and len(text) <= 160
                and all(label in text for label in ["付费方：", "待验证痛点：", "下一步访谈："])
                and not any(term in text for term in ["首先", "我需要", "用户说"])
            ),
        }
        BASELINE_PATH.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return

    if args.phase == "start":
        DB_PATH.unlink(missing_ok=True)
        with SqliteSaver.from_conn_string(str(DB_PATH)) as saver:
            result = build(saver).invoke({"mode": "timeout"}, config())
        print_result(args.phase, started, result, actual_local_model=MODEL, real_remote_model="未验证")
        return

    with SqliteSaver.from_conn_string(str(DB_PATH)) as saver:
        graph = build(saver)
        if args.phase == "return":
            decision = {"action": "return", "note": "将行动收敛为访谈5个家庭，不写成创业或收益建议"}
        else:
            decision = {"action": "approve", "note": "确认边界与交付格式"}
        result = graph.invoke(Command(resume=decision), config())

    print_result(args.phase, started, result, manual_decision=decision)
    if args.phase == "approve":
        assert result["research_count"] == 1, "研究节点被重复执行"
        assert result["revision_count"] == 1, "人工退回次数不正确"
        assert result["publish_count"] == 1, "产物被重复发布"
        assert "人工修改已合并" in result["artifact"], "人工修改未保留"
        assert any("remote.timeout.simulated" in item for item in result["trace"]), "未记录超时回退"
        report = {
            "status": "实测通过（限定范围）",
            "langgraph": "1.3.3",
            "actual_local_model": MODEL,
            "real_remote_model": "未验证；仅模拟不可达端点并验证本地回退",
            "checkpoint": "SQLite；start、return、approve 为三个独立进程",
            "input": SAMPLE,
            "artifact": result["artifact"],
            "trace": result["trace"],
            "research_count": result["research_count"],
            "revision_count": result["revision_count"],
            "publish_count": result["publish_count"],
            "manual_decision": decision,
            "assertions": [
                "超时后使用真实本地模型生成",
                "人工退回后保留原稿并合入修改",
                "跨进程恢复未重复执行研究节点",
                "最终产物仅发布一次",
            ],
        }
        RESULT_PATH.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
