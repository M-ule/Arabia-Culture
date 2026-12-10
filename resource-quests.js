// Heroes of History Wiki → Allied Cultures → Quests. Step numbers follow the wiki.
const RESOURCE_QUEST_GROUPS = [
  ["번영의 촉매",[["prosperity",null,{"커피콩":500,"몰약":220,"황동":300}]]],
  ["수로망",[["waterNetwork",null,{"커피콩":1000,"몰약":500,"황동":750}]]],
  ["시장의 성장",[["raw-7-complete",null,{"금화":2500,"낙타":1000}]]],
  ["씨앗에서 정상까지",[["raw-8-2",2,{"금화":3000}],["raw-8-3",3,{"낙타":300}],["raw-8-4",4,{"금화":6000}],["raw-8-5",5,{"낙타":500}],["raw-8-6",6,{"낙타":700}],["raw-8-8",8,{"금화":10000}]]],
  ["탁월함의 증표",[["raw-9-3",3,{"낙타":1500}],["raw-9-4",4,{"금화":20000}]]]
];
const RESOURCE_QUEST_LABELS = {};
const RESOURCE_QUEST_CURRENCY = "디르함";

// Completion requirements paraphrased from https://heroesofhistory.wiki/allied-cultures#quests
const QUEST_CONDITIONS = {
  "prosperity": "전체 5단계 완료. 마지막 단계 조건은 바자르 제안 1건 수락.",
  "waterNetwork": "전체 4단계 완료. 마지막 단계 조건은 관개 1단계 이상인 건물 5개 보유.",
  "raw-7-complete": "전체 5단계 완료. 마지막 단계 조건은 ‘중앙 바자르’ 연구 완료 및 바자르 제안 50건 수락.",
  "raw-8-2": "Lv.2 상인 3개 및 Lv.2 낙타 농장 2개 보유.",
  "raw-8-3": "아라비아 기술 13개 연구 완료 및 Lv.3 중형 주택 4개 보유.",
  "raw-8-4": "‘오일 램프’ 연구 완료 및 Lv.2 오일 램프 제조자 1개 보유.",
  "raw-8-5": "바자르 석유 제안 2건 수락 및 오일 램프 500개 수집.",
  "raw-8-6": "Lv.3 특수 관개 시설 1개 및 관개 1단계 이상인 건물 8개 보유.",
  "raw-8-8": "아라비아 기술 22개 연구 완료 및 Lv.3 건물 10개 보유.",
  "raw-9-3": "Lv.3 카펫 제조자 1개 또는 Lv.4 호화 작업장 1개 보유.",
  "raw-9-4": "바자르 면화 제안 2건 수락 및 카펫 100개 수집.",
  "seed": "전체 8단계 완료. 마지막 단계 조건은 아라비아 기술 22개 연구 완료 및 Lv.3 건물 10개 보유.",
  "distinction": "전체 9단계 완료. 마지막 단계 조건은 아라비아 기술 44개 연구 완료 및 Lv.6 건물 20개 보유.",
};

function questRewardOption(id, title, amounts, checkboxMarkup) {
  const condition = QUEST_CONDITIONS[id];
  const escape = value => value.replace(/[&"<>]/g, char => ({'&':'&amp;', '"':'&quot;', '<':'&lt;', '>':'&gt;'}[char]));
  const help = condition
    ? '<button type="button" class="info-tip" aria-label="' + escape(title + ' 완료 조건') +
      '" data-tip="' + escape(condition) + '">i</button>'
    : '';
  return '<div class="quest-reward-option"><label>' + checkboxMarkup + '<span><strong>' +
    escape(title) + '</strong><small>' + escape(amounts) + '</small></span></label>' + help + '</div>';
}

const RESOURCE_QUEST_ITEMS = Object.fromEntries(
  RESOURCE_QUEST_GROUPS.flatMap(([, entries]) => entries.map(([id, , items]) => [id, items]))
);

function normalizeResourceQuests(saved) {
  return Object.fromEntries(Object.keys(RESOURCE_QUEST_ITEMS)
    .filter(id => saved?.[id] === true).map(id => [id, true]));
}

function resourceQuestTotals(selected) {
  const totals = {};
  for (const [id, checked] of Object.entries(selected || {})) {
    if (checked !== true || !Object.hasOwn(RESOURCE_QUEST_ITEMS, id)) continue;
    for (const [name, amount] of Object.entries(RESOURCE_QUEST_ITEMS[id])) {
      totals[name] = (totals[name] || 0) + amount;
    }
  }
  return totals;
}

const RESOURCE_QUEST_AREAS = {"base":["금화","낙타"],"mid":["커피콩","황동","몰약","석유","면화"]};

function renderResourceQuests(selected, available = true, sharedRewards = []) {
  const entries = RESOURCE_QUEST_GROUPS.flatMap(([group, rows]) => rows.map(([id, step, items]) => [
    id, step === null ? group : group + ' · ' + step, items, selected?.[id] === true,
  ])).concat(sharedRewards);
  for (const panel of document.querySelectorAll('[data-resource-quest-area]')) {
    const area = panel.dataset.resourceQuestArea;
    const names = area === 'currency' ? [RESOURCE_QUEST_CURRENCY] : RESOURCE_QUEST_AREAS[area];
    const rows = entries.flatMap(([id, title, items, checked]) => {
      const amounts = Object.entries(items).filter(([name]) => names.includes(name));
      return amounts.length ? [[id, title, amounts, checked]] : [];
    });
    panel.hidden = !available || rows.length === 0;
    if (panel.hidden) continue;

    const options = panel.querySelector('.quest-reward-options');
    if (!options.hasChildNodes()) {
      options.innerHTML = rows.map(([id, title, amounts]) =>
        questRewardOption(id, title, formatResourceQuestItems(amounts),
          '<input type="checkbox" data-resource-quest="' + id + '">')
      ).join('');
    }
    const selections = new Map(rows.map(([id, , , checked]) => [id, checked]));
    for (const input of options.querySelectorAll('input')) {
      input.checked = selections.get(input.dataset.resourceQuest) === true;
    }
    const status = panel.querySelector('.resource-quest-totals');
    if (status) {
      const total = rows.reduce((sum, [, , amounts, checked]) => sum + (checked ? amounts[0][1] : 0), 0);
      status.textContent = total ? '선택 합계 · ' + formatResourceQuestItems([[RESOURCE_QUEST_CURRENCY, total]]) : '';
      status.hidden = !total;
    }
  }
}

function formatResourceQuestItems(items) {
  return items.map(([name, amount]) =>
    (RESOURCE_QUEST_LABELS[name] || name) + ' +' + amount.toLocaleString('ko-KR')
  ).join(' · ');
}

function bindResourceQuests(onChange, onSharedChange = onChange) {
  for (const panel of document.querySelectorAll('[data-resource-quest-area]')) {
    panel.addEventListener('change', event => {
      const id = event.target.dataset.resourceQuest;
      if (!id) return;
      if (Object.hasOwn(RESOURCE_QUEST_ITEMS, id)) onChange(id, event.target.checked);
      else onSharedChange(id, event.target.checked);
    });
  }
}

// Heroes of History Wiki → Allied Cultures → Quests, in displayed order.
const CITY_QUEST_EVENT_TITLES = {"페트라": "사막길의 승부"};

function cityQuestlines(wonder) {
  if (!Object.hasOwn(CITY_QUEST_EVENT_TITLES, wonder)) return [];

  const wonderStage = level => wonder + " Lv." + level + " 달성.";
  return [
    [CITY_QUEST_EVENT_TITLES[wonder], [
      ["‘아라비아의 부상’ 연구 완료.", {"디르함": 30}],
      ["Lv.1 중형 주택 3채 보유 및 Lv.1 상인 2개 보유.", {"디르함": 50}],
      ["디르함 10 수집 및 금화 8개 수집.", {"디르함": 100}],
    ], {"디르함": 500}],
    ["번영의 촉매", [
      ["‘낙타 사육’ 연구 완료.", {"디르함": 250}],
      ["Lv.1 낙타 농장 1개 보유 및 낙타 1개 수집.", {"낙타": 5}],
      ["‘바자르’ 연구 완료.", {"디르함": 250}],
      ["금화 10개 수집.", {"금화": 250}],
      ["바자르 제안 1건 수락.", {"낙타": 10}],
    ], {"페트라 보상 유형 미확인": 1, "디르함": 750, "커피콩": 500, "몰약": 220, "황동": 300}],
    ["영향력을 키우는 커피", [
      ["‘커피’ 연구 완료.", {"디르함": 150}],
      ["Lv.1 커피 제조자 1개 보유 또는 Lv.1 호화 작업장 1개 보유.", {"디르함": 250}],
      ["바자르 제안 2건 수락 및 커피 30개 수집.", {"디르함": 500}],
    ], {"페트라 보상 유형 미확인": 1, "디르함": 1500, "금화": 500, "낙타": 10}],
    ["향의 협약", [
      ["‘향’ 연구 완료.", {"디르함": 150}],
      ["Lv.1 향 제조자 1개 보유 또는 Lv.1 호화 작업장 1개 보유.", {"디르함": 250}],
      ["바자르 제안 2건 수락 및 향 15개 수집.", {"디르함": 500}],
    ], {"페트라 보상 유형 미확인": 1, "디르함": 1500, "금화": 500, "낙타": 10}],
    ["인구의 원리", [
      ["‘낭만시’ 연구 완료 및 영토 4칸 확보.", {"디르함": 750}],
      ["Lv.2 중형 주택 4채 보유 또는 Lv.2 호화 주택 2채 보유.", {"디르함": 750}],
      ["디르함 100 수집.", {"디르함": 1250}],
    ], {"디르함": 2500}],
    ["수로망", [
      ["디르함 100 보유 및 ‘기초 관개망’ 연구 완료.", {"낙타": 10}],
      ["영토 3칸 확보.", {"디르함": 1100}],
      ["Lv.2 오아시스 1개 보유 또는 Lv.2 노리아 1개 보유.", {"디르함": 1600}],
      ["관개 1단계 이상인 건물 5개 보유.", {"낙타": 40}],
    ], {"페트라 보상 유형 미확인": 2, "디르함": 2500, "커피콩": 1000, "몰약": 500, "황동": 750}],
    ["시장의 성장", [
      ["‘시장 가판대 개선’ 연구 완료 및 바자르 제안 10건 수락.", {"금화": 1000}],
      ["‘종이 포장’ 연구 완료 및 바자르 제안 15건 수락.", {"낙타": 40}],
      ["‘추시계’ 연구 완료 및 바자르 제안 20건 수락.", {"금화": 2000}],
      ["‘교량 제분소’ 연구 완료 및 바자르 제안 25건 수락.", {"낙타": 200}],
      ["‘중앙 바자르’ 연구 완료 및 바자르 제안 50건 수락.", {"금화": 4000}],
    ], {"금화": 2500, "낙타": 1000}],
    ["씨앗에서 정상까지", [
      ["아라비아 기술 9개 연구 완료 및 Lv.2 건물 6개 보유.", {"디르함": 2500}],
      ["Lv.2 상인 3개 보유 및 Lv.2 낙타 농장 2개 보유.", {"금화": 3000}],
      ["아라비아 기술 13개 연구 완료 및 Lv.3 중형 주택 4채 보유.", {"낙타": 300}],
      ["‘오일 램프’ 연구 완료 및 Lv.2 오일 램프 제조자 1개 보유.", {"금화": 6000}],
      ["바자르 석유 제안 2건 수락 및 오일 램프 500개 수집.", {"낙타": 500}],
      ["Lv.3 특수 관개 시설 1개 보유 및 관개 1단계 이상인 건물 8개 보유.", {"낙타": 700}],
      ["Lv.2 커피 제조자 2개 보유 및 Lv.2 향 제조자 2개 보유.", {"디르함": 5000}],
      ["아라비아 기술 22개 연구 완료 및 Lv.3 건물 10개 보유.", {"금화": 10000}],
    ], {"페트라 보상 유형 미확인": 5, "디르함": 50000, "커피콩": 12500, "향": 7000, "오일 램프": 1500}],
    ["탁월함의 증표", [
      ["Lv.3 작업장 3개 보유.", {"디르함": 10000}],
      ["‘카펫’ 연구 완료 및 영토 18칸 확보.", {"디르함": 15000}],
      ["Lv.3 카펫 제조자 1개 보유 또는 Lv.4 호화 작업장 1개 보유.", {"낙타": 1500}],
      ["바자르 목화 제안 2건 수락 및 카펫 100개 수집.", {"금화": 20000}],
      ["아라비아 기술 26개 연구 완료 및 Lv.4 건물 10개 보유.", {"디르함": 7500}],
      ["아라비아 기술 29개 연구 완료 및 Lv.4 특수 관개 시설 4개 보유.", {"디르함": 25000}],
      ["관개 1단계 이상인 건물 14개 보유.", {"디르함": 45000}],
      ["아라비아 기술 36개 연구 완료 및 Lv.5 건물 15개 보유.", {"디르함": 60000}],
      ["아라비아 기술 44개 연구 완료 및 Lv.6 건물 20개 보유.", {"디르함": 75000}],
    ], {"커피": 25000, "향": 14000, "오일 램프": 3000, "카펫": 1500}],
    ["불가사의 1단계", [
      [wonderStage(1), {"디르함": 1000}],
      [wonderStage(3), {"디르함": 2500}],
      [wonderStage(5), {"디르함": 5000}],
      [wonderStage(10), {"디르함": 15000}],
    ], {"아라비아 균열 토큰": 2}],
    ["불가사의 2단계", [
      [wonderStage(15), {"디르함": 20000}],
      [wonderStage(20), {"디르함": 50000}],
      [wonderStage(24), {"아라비아 균열 토큰": 1}],
      [wonderStage(25), {"디르함": 100000}],
    ], {"아라비아 균열 토큰": 2}],
    ["불가사의 3단계", [
      [wonderStage(30), {"디르함": 150000}],
      [wonderStage(35), {"전설 반물질 조각": 1}],
      [wonderStage(40), {"아라비아 균열 토큰": 3}],
      [wonderStage(45), {"아라비아 균열 토큰": 5}],
      [wonderStage(50), {"전설 반물질 조각": 1}],
    ], {"아라비아 균열 토큰": 15}],
  ];
}

function renderCityQuestlines(wonder, onToggle) {
  const groups = document.getElementById('cityQuestGroups');
  if (groups.dataset.wonder === wonder) return;
  groups.dataset.wonder = wonder;

  const questlines = cityQuestlines(wonder);
  document.getElementById('cityQuestContext').textContent = questlines.length
    ? wonder + ' · 위키 순서. 묶음 완료 보상은 해당 묶음의 모든 퀘스트 완료 시 지급.'
    : wonder + ' · 위키에서 완료 조건과 보상 미확인.';
  const format = reward => formatResourceQuestItems(Object.entries(reward));
  const escape = value => value.replace(/[&<>]/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[char]));

  groups.replaceChildren();
  for (const [index, [title, steps, completion]] of questlines.entries()) {
    const group = document.createElement('details');
    group.className = 'city-quest-group';
    const rows = steps.map(([condition, reward]) =>
      '<li><div class="city-quest-step"><span>' + escape(condition) +
      '</span><strong>' + escape(format(reward)) + '</strong></div></li>'
    ).join('');
    group.innerHTML = '<summary>' + (index + 1) + '. ' + escape(title) + '</summary>' +
      '<ol class="city-quest-steps">' + rows + '</ol>' +
      '<p class="city-quest-completion"><span>묶음 완료 보상</span><strong>' +
      (completion ? escape(format(completion)) : '위키에서 미확인') + '</strong></p>';
    if (onToggle) group.addEventListener('toggle', onToggle);
    groups.append(group);
  }
}
