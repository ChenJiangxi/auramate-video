#!/usr/bin/env node
// validate-style-config.js — 在生成或渲染前拒绝会错位、崩溃或静默截断的配置。
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function checkSceneTimes(value, scene, path = '') {
  if (Array.isArray(value)) { value.forEach((item, index) => checkSceneTimes(item, scene, `${path}[${index}]`)); return; }
  if (!value || typeof value !== 'object') return;
  if ((value.text || value.speaker) && (value.from !== undefined || value.to !== undefined)) {
    const from = Number(value.from ?? 0), to = Number(value.to ?? scene.duration);
    if (!Number.isFinite(from) || !Number.isFinite(to) || from < 0 || to < from || to > scene.duration) {
      scene.__timeErrors.push(`${path}: from/to 超出当前场景 ${scene.name || ''}（0–${scene.duration}）`);
    }
  }
  Object.entries(value).forEach(([key, child]) => checkSceneTimes(child, scene, path ? `${path}.${key}` : key));
}

function checkTitleText(value, label, errors) {
  if (typeof value !== 'string' || !value.trim()) return;
  const text = value.trim();
  if ([...text].length > 20) errors.push(`${label} 标题 ${text.length} 字，超过单行安全长度 20 字；请缩短`);
}

function validate(config, style) {
  const errors = [];
  if (!config || !Number.isFinite(config.duration) || config.duration <= 0) errors.push('duration 必须是正有限数值');
  if (!Array.isArray(config.scenes) || !config.scenes.length) errors.push('scenes 不能为空');
  if (config.captionY !== undefined && (!Number.isFinite(config.captionY) || config.captionY < 0 || config.captionY > 1920)) {
    errors.push('captionY 必须是 0–1920 内的有限数值');
  }
  if (errors.length) return errors;
  if (config.preview === false) {
    checkTitleText(config.seriesTitle, 'seriesTitle', errors);
    config.scenes.forEach((scene, index) => {
      if (Array.isArray(scene.title)) scene.title.forEach((line, i) => checkTitleText(line, `scenes[${index}].title[${i}]`, errors));
      else checkTitleText(scene.title, `scenes[${index}].title`, errors);
    });
  }
  if (['nianhua', 'mono'].includes(style)) {
    const total = config.scenes.reduce((sum, scene) => sum + Number(scene.duration), 0);
    if (!Number.isFinite(total) || Math.abs(total - config.duration) > 0.001) {
      errors.push(`scenes.duration 合计 ${total} 与 duration ${config.duration} 不一致`);
    }
    config.scenes.forEach((scene, index) => {
      if (!Number.isFinite(scene.duration) || scene.duration <= 0) errors.push(`scenes[${index}].duration 无效`);
    });
  }
  if (['broadcast', 'pixel'].includes(style)) {
    if (config.scenes.length !== 3) errors.push(`${style} 当前布局必须有 3 个场景`);
    const data = config.data || {};
    if (!Array.isArray(data.teams) || data.teams.length !== 2) errors.push('data.teams 必须正好两个队伍');
    if (!Array.isArray(data.initialScores) || data.initialScores.length !== 2
        || data.initialScores.some(value => !Number.isFinite(value))) errors.push('initialScores 必须是两个有限数值');
    if (!Number.isFinite(data.scoreMax) || data.scoreMax <= 0) errors.push('scoreMax 必须为正数');
    if (!Array.isArray(data.rounds) || data.rounds.length !== 3) errors.push(`${style} 当前布局必须有 3 个 rounds`);
    if (!Array.isArray(data.events)) errors.push('data.events 必须是数组');
    let previous = -Infinity;
    (data.events || []).forEach((event, index) => {
      if (!Number.isFinite(event.at) || event.at < previous) errors.push(`events[${index}].at 未按时间递增`);
      if (event.at < 0 || event.at > config.duration) errors.push(`events[${index}].at 超出总时长`);
      if (!Number.isInteger(event.team) || event.team < 0 || event.team > 1) errors.push(`events[${index}].team 必须是 0 或 1`);
      if (!Number.isFinite(event.points)) errors.push(`events[${index}].points 必须是有限数值`);
      previous = event.at;
    });
    const lastEvent = (data.events || []).reduce((max, event) => Math.max(max, event.at), 0);
    if (!Number.isFinite(data.resultAt) || data.resultAt < lastEvent || data.resultAt > config.duration) {
      errors.push('resultAt 必须不早于最后一个计分事件，且不能超过总时长');
    }
    if (Array.isArray(data.rounds)) {
      data.rounds.forEach((round, index) => {
        const scene = config.scenes[index];
        if (!scene) { errors.push(`rounds[${index}] 没有对应场景`); return; }
        if (!Number.isFinite(scene.start) || !Number.isFinite(scene.end) || scene.end <= scene.start) {
          errors.push(`scenes[${index}] 起止时间无效`); return;
        }
        const totals = [0, 0];
        for (const event of (data.events || []).filter(e => e.at >= scene.start && e.at < scene.end)) totals[event.team] += event.points;
        if (!Array.isArray(round.values) || round.values.length !== 2
            || totals[0] !== round.values[0] || totals[1] !== round.values[1]) {
          errors.push(`${round.label || `ROUND ${index + 1}`} ${JSON.stringify(round.values)} 与事件合计 ${JSON.stringify(totals)} 不一致`);
        }
      });
    }
  }
  config.scenes.forEach(scene => {
    scene.__timeErrors = [];
    checkSceneTimes(scene, scene);
    errors.push(...scene.__timeErrors);
    delete scene.__timeErrors;
  });
  return errors;
}

function load(template) {
  const file = path.join(template, 'config.js');
  const sandbox = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  return sandbox.window.STYLE_CONFIG;
}

if (require.main === module) {
  const argv = process.argv.slice(2), index = argv.indexOf('--template');
  const template = index >= 0 && argv[index + 1] ? path.resolve(argv[index + 1]) : null;
  if (!template) { console.error('需要 --template <目录>'); process.exit(2); }
  const errors = validate(load(template), path.basename(template));
  if (errors.length) { console.error(errors.map(error => `  ✗ ${error}`).join('\n')); process.exit(1); }
  console.log('  ✓ 模板配置有效');
}

module.exports = { validate, load };
