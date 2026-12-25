document.addEventListener('DOMContentLoaded', function () {
  const filePath = './member.csv';

  fetch(filePath)
    .then(response => response.text())
    .then(csvText => {
      processCSV(csvText);
    })
    .catch(error => console.error('Error:', error));

  function processCSV(csvText) {
    const rows = csvText.split('\n').map(row => row.trim()).filter(row => row !== '');
    const membersDiv = document.getElementById('members');
    let currentGrade = '';
    let currentGender = '';
    let wrapperSection = null;

    rows.slice(1).forEach(row => {
      const cols = row.split(',');

      const grade = cols[0];
      const gender = cols[1];
      const picCode = cols[3] + "_" + cols[4];
      const nameRuby = cols[4] + " " + cols[3];

      if (grade !== currentGrade || gender !== currentGender || !wrapperSection) {
        currentGrade = grade;
        currentGender = gender;

        const label = document.createElement('h2');
        label.className = 'label';
        label.textContent = `${grade}年生 ${gender === 'M' ? '男子' : '女子'}`;
        membersDiv.appendChild(label);

        wrapperSection = document.createElement('section');
        wrapperSection.className = 'member_group';
        membersDiv.appendChild(wrapperSection);
      }

      const memberSection = document.createElement('section');
      memberSection.classList.add('content_member');

      let memberHTML = `
        <div class="pic_member">
          <img src="./photo/${picCode}.jpg" alt="${cols[2]}" loading="lazy">
        </div>
        <div class="info_member">
          <table class="prof_member">
            <tr>
              <td class="name">${cols[2]}</td>
              <th class="job">${cols[5]}</th>
            </tr>
            <tr><td class="ruby">${nameRuby}</td></tr>
            <tr><td class="dep">${cols[6]}</td></tr>
          </table>
          <table class="desc_member">
            <tr>
              <th class="info_detail">出身高校</th><td class="column">：</td>
              <td>${cols[7]}(${cols[8]})</td>
            </tr>
            <tr>
              <th class="info_detail">自己PR</th><td class="column">：</td>
              <td>${cols[9]}</td>
            </tr>
            <tr>
              <th class="info_detail">部活PR</th><td class="column">：</td>
              <td>${cols[10]}</td>
            </tr>`;

      if (cols[11] && cols[11].trim() !== "") {
        memberHTML += `
            <tr>
              <th class="info_detail">戦績</th><td class="column">：</td>
              <td>${cols[11]}</td>
            </tr>`;
      }

      memberHTML += `
          </table>
        </div>
      `;

      memberSection.innerHTML = memberHTML;
      wrapperSection.appendChild(memberSection);
    });
  }
});
