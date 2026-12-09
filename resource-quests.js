// Heroes of History Wiki → Allied Cultures → Quests. Step numbers follow the wiki.
const RESOURCE_QUEST_GROUPS = [
  ["이벤트 시작",[["raw-1-1","개별 퀘스트 1",{"디르함":30}],["raw-1-2","개별 퀘스트 2",{"디르함":50}],["raw-1-3","개별 퀘스트 3",{"디르함":100}],["raw-1-complete","묶음 완료",{"디르함":500}]]],
  ["번영의 촉매",[["raw-2-1","개별 퀘스트 1",{"디르함":250}],["raw-2-2","개별 퀘스트 2",{"낙타":5}],["raw-2-3","개별 퀘스트 3",{"디르함":250}],["raw-2-4","개별 퀘스트 4",{"금화":250}],["raw-2-5","개별 퀘스트 5",{"낙타":10}],["prosperity","묶음 완료",{"커피콩":500,"몰약":220,"황동":300,"디르함":750}]]],
  ["영향력을 키우는 커피",[["raw-3-1","개별 퀘스트 1",{"디르함":150}],["raw-3-2","개별 퀘스트 2",{"디르함":250}],["raw-3-3","개별 퀘스트 3",{"디르함":500}],["raw-3-complete","묶음 완료",{"디르함":1500,"금화":500,"낙타":10}]]],
  ["향기로운 협약",[["raw-4-1","개별 퀘스트 1",{"디르함":150}],["raw-4-2","개별 퀘스트 2",{"디르함":250}],["raw-4-3","개별 퀘스트 3",{"디르함":500}],["raw-4-complete","묶음 완료",{"디르함":1500,"금화":500,"낙타":10}]]],
  ["인구의 원리",[["raw-5-1","개별 퀘스트 1",{"디르함":750}],["raw-5-2","개별 퀘스트 2",{"디르함":750}],["raw-5-3","개별 퀘스트 3",{"디르함":1250}],["raw-5-complete","묶음 완료",{"디르함":2500}]]],
  ["수로망",[["raw-6-1","개별 퀘스트 1",{"낙타":10}],["raw-6-2","개별 퀘스트 2",{"디르함":1100}],["raw-6-3","개별 퀘스트 3",{"디르함":1600}],["raw-6-4","개별 퀘스트 4",{"낙타":40}],["waterNetwork","묶음 완료",{"커피콩":1000,"몰약":500,"황동":750,"디르함":2500}]]],
  ["시장의 성장",[["raw-7-1","개별 퀘스트 1",{"금화":1000}],["raw-7-2","개별 퀘스트 2",{"낙타":40}],["raw-7-3","개별 퀘스트 3",{"금화":2000}],["raw-7-4","개별 퀘스트 4",{"낙타":200}],["raw-7-5","개별 퀘스트 5",{"금화":4000}],["raw-7-complete","묶음 완료",{"금화":2500,"낙타":1000}]]],
  ["씨앗에서 정상까지",[["raw-8-1","개별 퀘스트 1",{"디르함":2500}],["raw-8-2","개별 퀘스트 2",{"금화":3000}],["raw-8-3","개별 퀘스트 3",{"낙타":300}],["raw-8-4","개별 퀘스트 4",{"금화":6000}],["raw-8-5","개별 퀘스트 5",{"낙타":500}],["raw-8-6","개별 퀘스트 6",{"낙타":700}],["raw-8-7","개별 퀘스트 7",{"디르함":5000}],["raw-8-8","개별 퀘스트 8",{"금화":10000}]]],
  ["탁월함의 증표",[["raw-9-1","개별 퀘스트 1",{"디르함":10000}],["raw-9-2","개별 퀘스트 2",{"디르함":15000}],["raw-9-3","개별 퀘스트 3",{"낙타":1500}],["raw-9-4","개별 퀘스트 4",{"금화":20000}],["raw-9-5","개별 퀘스트 5",{"디르함":7500}],["raw-9-6","개별 퀘스트 6",{"디르함":25000}],["raw-9-7","개별 퀘스트 7",{"디르함":45000}],["raw-9-8","개별 퀘스트 8",{"디르함":60000}],["raw-9-9","개별 퀘스트 9",{"디르함":75000}]]],
  ["불가사의 1단계",[["raw-10-1","개별 퀘스트 1",{"디르함":1000}],["raw-10-2","개별 퀘스트 2",{"디르함":2500}],["raw-10-3","개별 퀘스트 3",{"디르함":5000}],["raw-10-4","개별 퀘스트 4",{"디르함":15000}]]],
  ["불가사의 2단계",[["raw-11-1","개별 퀘스트 1",{"디르함":20000}],["raw-11-2","개별 퀘스트 2",{"디르함":50000}],["raw-11-4","개별 퀘스트 4",{"디르함":100000}]]],
  ["불가사의 3단계",[["raw-12-1","개별 퀘스트 1",{"디르함":150000}]]]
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

function renderResourceQuests(selected, available = true, sharedCurrency = []) {
  const totals = resourceQuestTotals(selected);
  const entries = RESOURCE_QUEST_GROUPS.flatMap(([group, rows]) => rows.map(([id, step, items]) => [
    id, step === '묶음 완료' ? group + ' 보상' : group + ' · ' + step, items, selected?.[id] === true,
  ]));
  const panels = [
    ['resourceQuestPanel', entries, Object.entries(totals).filter(([name]) => name !== RESOURCE_QUEST_CURRENCY),
      name => name !== RESOURCE_QUEST_CURRENCY],
    ['currencyQuestPanel', entries.concat(sharedCurrency.map(([id, title, items, checked]) => [id, title+' 보상', items, checked])),
      [[RESOURCE_QUEST_CURRENCY, (totals[RESOURCE_QUEST_CURRENCY] || 0) + sharedCurrency.reduce((sum, [, , items, checked]) =>
        sum + (checked ? items[RESOURCE_QUEST_CURRENCY] : 0), 0)]].filter(([, amount]) => amount > 0),
      name => name === RESOURCE_QUEST_CURRENCY],
  ];
  for (const [panelId, candidates, selectedItems, includes] of panels) {
    const panel = document.getElementById(panelId);
    panel.hidden = !available;
    if (!available) continue;
    const options = panel.querySelector('.quest-reward-options');
    const rows = candidates.flatMap(([id, title, items, checked]) => {
      const amounts = Object.entries(items).filter(([name]) => includes(name));
      return amounts.length ? [[id, title, amounts, checked]] : [];
    });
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
    status.textContent = selectedItems.length ? '선택한 보상 · ' + formatResourceQuestItems(selectedItems) : '';
    status.hidden = !selectedItems.length;
  }
}

function formatResourceQuestItems(items) {
  return items.map(([name, amount]) =>
    (RESOURCE_QUEST_LABELS[name] || name) + ' +' + amount.toLocaleString('ko-KR')
  ).join(' · ');
}

function bindResourceQuests(onChange, onSharedChange = onChange) {
  for (const panelId of ['resourceQuestPanel', 'currencyQuestPanel']) {
    document.getElementById(panelId).addEventListener('change', event => {
      const id = event.target.dataset.resourceQuest;
      if (!id) return;
      if (Object.hasOwn(RESOURCE_QUEST_ITEMS, id)) onChange(id, event.target.checked);
      else if (panelId === 'currencyQuestPanel') onSharedChange(id, event.target.checked);
    });
  }
}
