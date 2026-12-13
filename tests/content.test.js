import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { projects } from "../src/projects.js";
import { opportunities, branches, mentalModels, risks, weekPlan, sources } from "../src/content.js";

const publicPath = (relativePath) => fileURLToPath(new URL(`../public/${relativePath.replace(/^\.\//, "")}`, import.meta.url));

test("20 个项目排名唯一且按总分降序", () => {
  assert.equal(projects.length, 20);
  assert.deepEqual(projects.map((project) => project.rank), Array.from({ length: 20 }, (_, index) => index + 1));
  assert.equal(new Set(projects.map((project) => project.repo)).size, 20);
  for (let index = 1; index < projects.length; index += 1) {
    assert.ok(projects[index - 1].total >= projects[index].total);
  }
});

test("每个项目都有完整评分、机制、证据、试跑和边界", () => {
  for (const project of projects) {
    assert.equal(project.scores.length, 4, project.name);
    assert.equal(project.total, project.scores.reduce((sum, score) => sum + score, 0), project.name);
    assert.ok(project.scores[0] <= 40 && project.scores[1] <= 30 && project.scores[2] <= 20 && project.scores[3] <= 10, project.name);
    assert.ok(project.scores.every((score) => score >= 0), project.name);
    assert.match(project.url, /^https:\/\/github\.com\//, project.name);
    assert.match(project.commit, /^[0-9a-f]{7,40}$/, project.name);
    assert.ok(project.flow.length >= 3, project.name);
    assert.ok(project.evidence.length >= 1, project.name);
    assert.ok(project.command.length > 10, project.name);
    assert.ok(project.pass.length > 10, project.name);
    for (const [, href] of project.evidence) assert.match(href, /^https:\/\//, project.name);
  }
});

test("归档项目不会被标为生产实测通过", () => {
  for (const name of ["Flowise（历史参考）", "AutoGen（历史参考）"]) {
    const project = projects.find((item) => item.name === name);
    assert.ok(project, name);
    assert.match(project.status, /已归档/);
    assert.doesNotMatch(project.status, /实测通过/);
  }
});

test("四类机会、三条路径与思维/风险清单完整", () => {
  assert.equal(opportunities.length, 4);
  assert.deepEqual(Object.keys(branches), ["normal", "timeout", "returned"]);
  for (const branch of Object.values(branches)) assert.equal(branch.steps.length, 5);
  assert.equal(mentalModels.length, 27);
  assert.equal(risks.length, 20);
  assert.equal(weekPlan.length, 7);
  for (const opportunity of opportunities) {
    assert.match(opportunity.source, /^https:\/\//);
    assert.equal(opportunity.experiment.length, 3);
    assert.ok(opportunity.stop.length > 10);
    assert.ok(existsSync(publicPath(opportunity.image)), opportunity.image);
  }
});

test("本地图片、视频和可下载实测证据均存在", () => {
  const assets = [
    "assets/mother-daughter-40227686.jpg",
    "assets/home-care-7551686.jpg",
    "assets/caregiver-cottonbro-6943483.mp4",
    "assets/dify-human-input-workflow.png",
    "evidence/single-model-baseline.json",
    "evidence/single-model-baseline-v2.json",
    "evidence/single-model-baseline-v3.json",
    "evidence/langgraph-result.json",
    "evidence/langgraph_loop_test.py",
  ];
  for (const asset of assets) assert.ok(existsSync(publicPath(asset)), asset);
  for (const project of projects.filter((item) => item.screenshot)) assert.ok(existsSync(publicPath(project.screenshot)));
});

test("来源链接有效且没有已知拼写错误", () => {
  assert.ok(sources.length >= 10);
  for (const [, , href] of sources) {
    assert.match(href, /^https:\/\//);
    assert.doesNotMatch(href, /chinannews/);
  }
});
