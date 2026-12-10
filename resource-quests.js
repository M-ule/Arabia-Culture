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
