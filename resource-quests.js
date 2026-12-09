// Heroes of History Wiki → Allied Cultures → Quests. Step numbers follow the wiki.
const RESOURCE_QUEST_GROUPS = [
  ["이벤트 시작",[["raw-1-1","개별 퀘스트 1",{"디르함":30}],["raw-1-2","개별 퀘스트 2",{"디르함":50}],["raw-1-3","개별 퀘스트 3",{"디르함":100}],["raw-1-complete","묶음 완료",{"디르함":500}]]],
  ["번영의 촉매",[["raw-2-1","개별 퀘스트 1",{"디르함":250}],["raw-2-2","개별 퀘스트 2",{"낙타":5}],["raw-2-3","개별 퀘스트 3",{"디르함":250}],["raw-2-4","개별 퀘스트 4",{"금화":250}],["raw-2-5","개별 퀘스트 5",{"낙타":10}]]],
  ["영향력을 키우는 커피",[["raw-3-1","개별 퀘스트 1",{"디르함":150}],["raw-3-2","개별 퀘스트 2",{"디르함":250}],["raw-3-3","개별 퀘스트 3",{"디르함":500}],["raw-3-complete","묶음 완료",{"디르함":1500,"금화":500,"낙타":10}]]],
  ["향기로운 협약",[["raw-4-1","개별 퀘스트 1",{"디르함":150}],["raw-4-2","개별 퀘스트 2",{"디르함":250}],["raw-4-3","개별 퀘스트 3",{"디르함":500}],["raw-4-complete","묶음 완료",{"디르함":1500,"금화":500,"낙타":10}]]],
  ["인구의 원리",[["raw-5-1","개별 퀘스트 1",{"디르함":750}],["raw-5-2","개별 퀘스트 2",{"디르함":750}],["raw-5-3","개별 퀘스트 3",{"디르함":1250}],["raw-5-complete","묶음 완료",{"디르함":2500}]]],
  ["수로망",[["raw-6-1","개별 퀘스트 1",{"낙타":10}],["raw-6-2","개별 퀘스트 2",{"디르함":1100}],["raw-6-3","개별 퀘스트 3",{"디르함":1600}],["raw-6-4","개별 퀘스트 4",{"낙타":40}]]],
  ["시장의 성장",[["raw-7-1","개별 퀘스트 1",{"금화":1000}],["raw-7-2","개별 퀘스트 2",{"낙타":40}],["raw-7-3","개별 퀘스트 3",{"금화":2000}],["raw-7-4","개별 퀘스트 4",{"낙타":200}],["raw-7-5","개별 퀘스트 5",{"금화":4000}],["raw-7-complete","묶음 완료",{"금화":2500,"낙타":1000}]]],
  ["씨앗에서 정상까지",[["raw-8-1","개별 퀘스트 1",{"디르함":2500}],["raw-8-2","개별 퀘스트 2",{"금화":3000}],["raw-8-3","개별 퀘스트 3",{"낙타":300}],["raw-8-4","개별 퀘스트 4",{"금화":6000}],["raw-8-5","개별 퀘스트 5",{"낙타":500}],["raw-8-6","개별 퀘스트 6",{"낙타":700}],["raw-8-7","개별 퀘스트 7",{"디르함":5000}],["raw-8-8","개별 퀘스트 8",{"금화":10000}]]],
  ["탁월함의 증표",[["raw-9-1","개별 퀘스트 1",{"디르함":10000}],["raw-9-2","개별 퀘스트 2",{"디르함":15000}],["raw-9-3","개별 퀘스트 3",{"낙타":1500}],["raw-9-4","개별 퀘스트 4",{"금화":20000}],["raw-9-5","개별 퀘스트 5",{"디르함":7500}],["raw-9-6","개별 퀘스트 6",{"디르함":25000}],["raw-9-7","개별 퀘스트 7",{"디르함":45000}],["raw-9-8","개별 퀘스트 8",{"디르함":60000}],["raw-9-9","개별 퀘스트 9",{"디르함":75000}]]],
  ["불가사의 1단계",[["raw-10-1","개별 퀘스트 1",{"디르함":1000}],["raw-10-2","개별 퀘스트 2",{"디르함":2500}],["raw-10-3","개별 퀘스트 3",{"디르함":5000}],["raw-10-4","개별 퀘스트 4",{"디르함":15000}]]],
  ["불가사의 2단계",[["raw-11-1","개별 퀘스트 1",{"디르함":20000}],["raw-11-2","개별 퀘스트 2",{"디르함":50000}],["raw-11-4","개별 퀘스트 4",{"디르함":100000}]]],
  ["불가사의 3단계",[["raw-12-1","개별 퀘스트 1",{"디르함":150000}]]]
];
const RESOURCE_QUEST_LABELS = {};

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

function renderResourceQuests(selected, available = true) {
  const panel = document.getElementById('resourceQuestPanel');
  panel.hidden = !available;
  if (!available) return;

  const list = panel.querySelector('.resource-quest-list');
  if (!list.hasChildNodes()) {
    list.innerHTML = RESOURCE_QUEST_GROUPS.map(([title, entries]) => {
      const cards = entries.map(([id, label, items]) =>
        '<label><input type="checkbox" data-resource-quest="' + id + '" aria-label="' +
        title + ' · ' + label + ' · ' + formatResourceQuestItems(items) + '">' +
        '<span><strong>' + label + '</strong><small>' + formatResourceQuestItems(items) + '</small></span></label>'
      ).join('');
      return '<details><summary>' + title + '</summary><div class="quest-reward-options">' + cards + '</div></details>';
    }).join('');
  }
  for (const input of list.querySelectorAll('input')) {
    input.checked = selected?.[input.dataset.resourceQuest] === true;
  }
  const totals = formatResourceQuestItems(resourceQuestTotals(selected));
  const status = panel.querySelector('.resource-quest-totals');
  status.textContent = totals ? '선택한 자원 보상 · ' + totals : '';
  status.hidden = !totals;
}

function formatResourceQuestItems(items) {
  return Object.entries(items).map(([name, amount]) =>
    (RESOURCE_QUEST_LABELS[name] || name) + ' +' + amount.toLocaleString('ko-KR')
  ).join(' · ');
}

function bindResourceQuests(onChange) {
  document.getElementById('resourceQuestPanel').addEventListener('change', event => {
    const id = event.target.dataset.resourceQuest;
    if (Object.hasOwn(RESOURCE_QUEST_ITEMS, id)) onChange(id, event.target.checked);
  });
}
