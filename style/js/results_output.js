// グローバル変数で各CSVのデータを保持
let masterData = [];
let teamData = [];
let indiData = [];
let dataReadyCount = 0;

/**
 * ページのURLから年を抽出します (例: /results_10.html -> "10")
 * @returns {string|null} 抽出した年の文字列、またはnull
 */
function extractYearFromURL() {
  const match = window.location.pathname.match(/results_(\d{2})/);
  return match ? match[1] : null;
}

/**
 * CSVファイルを非同期で取得し、解析して指定された配列に格納します
 * @param {string} url - CSVファイルのURL
 * @param {Array} targetArray - 解析結果を格納する配列
 * @param {Function} callback - ファイル処理完了後に呼び出す関数
 */
function fetchAndParseCSV(url, targetArray, callback) {
  fetch(url)
    .then(response => response.text())
    .then(csvText => {
      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        // ヘッダー名を整形（前後の空白と末尾のカンマを削除）
        transformHeader: header => header.trim().replace(/,$/, ''),
        complete: results => {
          targetArray.length = 0; // 配列を初期化
          targetArray.push(...results.data);
          callback(); // 完了を通知
        }
      });
    });
}

/*3つのCSVファイルがすべて読み込まれたら、結果のレンダリングを開始*/
function renderIfReady() {
  dataReadyCount++;
  if (dataReadyCount === 3) {
    renderAllResults();
  }
}

/*masterDataに基づいてすべての試合結果をHTMLに描画*/
function renderAllResults() {
  const teamContainer = document.getElementById('dantai');
  const individualContainer = document.getElementById('kojin');

  // コンテナが存在しない場合は処理を中断
  if (!teamContainer || !individualContainer) {
    console.error('結果を表示するためのコンテナが見つかりません。');
    return;
  }

  let teamHtml = '';
  let individualHtml = '';

  // masterDataをループして、カテゴリごとにHTMLを振り分ける
  masterData.forEach(tournament => {
    if (tournament.category === 'team') {
      teamHtml += renderTeamEvent(tournament);
    } else if (tournament.category === 'individual') {
      individualHtml += renderIndividualEvent(tournament);
    }
  });

  // それぞれのコンテナに生成したHTMLを挿入
  teamContainer.innerHTML = teamHtml;
  individualContainer.innerHTML = individualHtml;
}

/**
 * 団体戦のHTMLを生成します
 * @param {object} tournament - masterData内の大会情報オブジェクト
 * @returns {string} 生成されたHTML文字列
 */
function renderTeamEvent(tournament) {
  const relevantMatches = teamData.filter(match => match.id === tournament.id);
  if (relevantMatches.length === 0) return '';

  const groupedBySubId = relevantMatches.reduce((acc, match) => {
    const key = match.sub_id || 'default';
    if (!acc[key]) acc[key] = [];
    acc[key].push(match);
    return acc;
  }, {});

  let finalResultText = tournament.final_result || '';
  if (!finalResultText) {
      const summaryRow = relevantMatches.find(m => m.sub_id === 'final');
      if (summaryRow) {
          finalResultText = `結果は${summaryRow.result === 'w' ? summaryRow.kyudai : summaryRow.oppo}の勝利となりました。`;
      }
  }

  let eventHtml = `
    <hr class="j">
    <h4 class="match-title">${tournament.title}　${tournament.mf}</h4>
    <h5 class="match-title-sub">会場：${tournament.location}　　(${tournament.date})</h5>
    <hr class="j">
    <p class="final-result">${finalResultText}</p>
  `;

  const hasMultipleSubEvents = Object.keys(groupedBySubId).length > 1 && !groupedBySubId['default'];

  for (const subId in groupedBySubId) {
    if (subId === 'default' && Object.keys(groupedBySubId).length > 1) continue;
    
    const matches = groupedBySubId[subId];
    const summary = matches.find(m => m['S/D'] && m['S/D'].toLowerCase() === 'final');
    const games = matches.filter(m => m !== summary);

    if (hasMultipleSubEvents && subId !== 'final' && subId !== '') {
        eventHtml += `<h6>${subId}</h6>`;
    }

    if (summary) {
        const kyudaiSymbol = summary.result === 'w' ? '&cir;' : '&times;';
        const oppoSymbol = summary.result === 'w' ? '&times;' : '&cir;';
        
        eventHtml += `
          <table class="results">
            <tr>
              <th class="total">total</th>
              <th class="worl">${kyudaiSymbol}</th>
              <th class="univ">${summary.kyudai}</th>
              <th class="score">${summary.score.replace(/\n/g, '<br>')}</th>
              <th class="univ">${summary.oppo}</th>
              <th class="worl">${oppoSymbol}</th>
            </tr>
        `;
    } else {
        eventHtml += `<table class="results">`;
    }

    games.forEach(game => {
        if (!game['S/D']) return;
        const kyudaiSymbol = game.result === 'w' ? '&cir;' : '&times;';
        const oppoSymbol = game.result === 'w' ? '&times;' : '&cir;';
        eventHtml += `
            <tr>
                <td>${game['S/D']}${game.num}</td>
                <td>${kyudaiSymbol}</td>
                <td>${game.kyudai}</td>
                <td>${game.score}</td>
                <td>${game.oppo}</td>
                <td>${oppoSymbol}</td>
            </tr>
        `;
    });
    eventHtml += `</table>`;
  }
  return eventHtml;
}

/**
 * 個人戦のHTMLを生成します（新しいテンプレートに対応）
 * @param {object} tournament - masterData内の大会情報オブジェクト
 * @returns {string} 生成されたHTML文字列
 */
function renderIndividualEvent(tournament) {
    const relevantResults = indiData.filter(res => res.id === tournament.id);
    if (relevantResults.length === 0) return '';

    // --- 1. 本戦出場者リストの作成 ---
    const singlesPlayers = new Set();
    const doublesPlayers = new Set();

    relevantResults.forEach(res => {
        if (res.sub_id.includes('シングルス')) {
            singlesPlayers.add(res.name);
        } else if (res.sub_id.includes('ダブルス')) {
            doublesPlayers.add(res.name);
        }
    });

    let eventHtml = `
        <hr class="j">
        <h4 class="match-title">${tournament.title}本戦出場者</h4>
        <h5 class="match-title-sub">会場：${tournament.location || ''} (${tournament.date})</h5>
        <hr class="j">
        <div class="members">
    `;

    if (singlesPlayers.size > 0) {
        eventHtml += `
            <div>
                <p class="sord">シングルス</p>
                <div class="list">
                    ${[...singlesPlayers].map(name => `<p class="name">${name}</p>`).join('')}
                </div>
            </div>
        `;
    }

    if (doublesPlayers.size > 0) {
        eventHtml += `
            <div>
                <p class="sord">ダブルス</p>
                <div class="list">
                    ${[...doublesPlayers].map(name => `<p class="name">${name.replace(/組$/, '')} 組</p>`).join('')}
                </div>
            </div>
        `;
    }
    
    eventHtml += `</div>`;

    // --- 2. 試合結果テーブルの作成 ---
    eventHtml += `
        <hr class="j">
        <h4 class="match-title">${tournament.title}試合結果</h4>
        <hr class="j">
        <br>
    `;


    //インカレ用
    if(tournament.id.includes("incare")){
    eventHtml = `
        <hr class="j">
        <h4 class="match-title">${tournament.title}出場者</h4>
        <h5 class="match-title-sub">会場：${tournament.location || ''} (${tournament.date})</h5>
        <hr class="j">
        <div class="members">
    `;

    if (singlesPlayers.size > 0) {
        eventHtml += `
            <div>
                <p class="sord">シングルス</p>
                <div class="list">
                    ${[...singlesPlayers].map(name => `<p class="name">${name}</p>`).join('')}
                </div>
            </div>
        `;
    }

    if (doublesPlayers.size > 0) {
        eventHtml += `
            <div>
                <p class="sord">ダブルス</p>
                <div class="list">
                    ${[...doublesPlayers].map(name => `<p class="name">${name.replace(/組$/, '')} 組</p>`).join('')}
                </div>
            </div>
        `;
    }
    //ここまでインカレ用（もっといい書き方確実にあります）
    
    eventHtml += `</div>`;

    // --- 2. 試合結果テーブルの作成 ---
    eventHtml += `
        <hr class="j">
        <h4 class="match-title">${tournament.title}試合結果</h4>
        <hr class="j">
        <br>
    `;
    }

    // 試合を 'sub_id' (例: "男子シングルス1R") ごとにグループ化
    const groupedBySubId = relevantResults.reduce((acc, res) => {
        const key = res.sub_id || 'unknown';
        if (!acc[key]) acc[key] = [];
        acc[key].push(res);
        return acc;
    }, {});

    // 各グループごとにテーブルを生成
    for (const subId in groupedBySubId) {
        const games = groupedBySubId[subId];
        eventHtml += `
            <table class="results-kojin">
                <tr>
                    <th colspan="5" class="table-title">${subId}</th>
                </tr>
        `;
        games.forEach(game => {
            const kyudaiSymbol = game.result === 'w' ? '&cir;' : '&times;';
            const oppoSymbol = game.result === 'w' ? '&times;' : '&cir;';
            eventHtml += `
                <tr>
                    <td>${kyudaiSymbol}</td>
                    <td>${game.name}</td> 
                    <td>${game.score}</td>
                    <td>${game.oppo_name}</td> 
                    <td>${oppoSymbol}</td> 
                </tr>
            `;
        });
        eventHtml += `</table>`;
    }

    return eventHtml;
}

// --- Main execution ---
const year = extractYearFromURL();
if (year) {
  // 実際のファイルパスに合わせて調整してください
  const basePath = `./results_data/results_${year}`;
  fetchAndParseCSV(`${basePath}/results_${year}_master.csv`, masterData, renderIfReady);
  fetchAndParseCSV(`${basePath}/results_${year}_team.csv`, teamData, renderIfReady);
  fetchAndParseCSV(`${basePath}/results_${year}_individual.csv`, indiData, renderIfReady);
}