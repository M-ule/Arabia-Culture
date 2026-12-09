// Heroes of History Wiki → Allied Cultures → Quests. Step numbers follow the wiki.
const RESOURCE_QUEST_GROUPS = [
  ["번영의 촉매",[["prosperity",null,{"커피콩":500,"몰약":220,"황동":300,"디르함":750}]]],
  ["영향력을 키우는 커피",[["raw-3-complete",null,{"디르함":1500,"금화":500,"낙타":10}]]],
  ["향기로운 협약",[["raw-4-complete",null,{"디르함":1500,"금화":500,"낙타":10}]]],
  ["인구의 원리",[["raw-5-3",3,{"디르함":1250}],["raw-5-complete",null,{"디르함":2500}]]],
  ["수로망",[["raw-6-2",2,{"디르함":1100}],["raw-6-3",3,{"디르함":1600}],["waterNetwork",null,{"커피콩":1000,"몰약":500,"황동":750,"디르함":2500}]]],
  ["시장의 성장",[["raw-7-1",1,{"금화":1000}],["raw-7-2",2,{"낙타":40}],["raw-7-3",3,{"금화":2000}],["raw-7-4",4,{"낙타":200}],["raw-7-5",5,{"금화":4000}],["raw-7-complete",null,{"금화":2500,"낙타":1000}]]],
  ["씨앗에서 정상까지",[["raw-8-1",1,{"디르함":2500}],["raw-8-2",2,{"금화":3000}],["raw-8-3",3,{"낙타":300}],["raw-8-4",4,{"금화":6000}],["raw-8-5",5,{"낙타":500}],["raw-8-6",6,{"낙타":700}],["raw-8-7",7,{"디르함":5000}],["raw-8-8",8,{"금화":10000}]]],
  ["탁월함의 증표",[["raw-9-1",1,{"디르함":10000}],["raw-9-2",2,{"디르함":15000}],["raw-9-3",3,{"낙타":1500}],["raw-9-4",4,{"금화":20000}],["raw-9-5",5,{"디르함":7500}],["raw-9-6",6,{"디르함":25000}],["raw-9-7",7,{"디르함":45000}],["raw-9-8",8,{"디르함":60000}],["raw-9-9",9,{"디르함":75000}]]],
  ["불가사의 1단계",[["raw-10-1",1,{"디르함":1000}],["raw-10-2",2,{"디르함":2500}],["raw-10-3",3,{"디르함":5000}],["raw-10-4",4,{"디르함":15000}]]],
  ["불가사의 2단계",[["raw-11-1",1,{"디르함":20000}],["raw-11-2",2,{"디르함":50000}],["raw-11-4",4,{"디르함":100000}]]],
  ["불가사의 3단계",[["raw-12-1",1,{"디르함":150000}]]]
];
const RESOURCE_QUEST_LABELS = {};
const RESOURCE_QUEST_CURRENCY = "디르함";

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
        '<label><input type="checkbox" data-resource-quest="' + id + '">' +
        '<span><strong>' + title + '</strong><small>' + formatResourceQuestItems(amounts) + '</small></span></label>'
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
