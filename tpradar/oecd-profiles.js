'use strict';

const profileQuery = document.getElementById('profile-query');
const profileCount = document.getElementById('profile-count');
const emptyProfiles = document.getElementById('no-profiles');
const profileRows = [...document.querySelectorAll('#profile-results [data-profile]')]
  .map(row => ({row, code: row.id.slice('profile-'.length), names: searchIndex.fold(row.dataset.profile)}));

function filterProfiles() {
  const query = searchIndex.fold(profileQuery.value);
  const words = query.split(' ').filter(Boolean);
  const exactCode = /^[a-z]{2}$/.test(query) && profileRows.some(profile => profile.code === query);
  let count = 0;
  for (const {row, code, names} of profileRows) {
    row.hidden = exactCode ? code !== query : !words.every(word => names.includes(word));
    if (!row.hidden) count++;
  }
  profileCount.textContent = count + (count === 1 ? ' profile' : ' profiles');
  emptyProfiles.hidden = count > 0;
}

profileQuery.value = (new URLSearchParams(location.search).get('q') || '').slice(0, profileQuery.maxLength);
profileQuery.addEventListener('input', filterProfiles);
document.getElementById('profile-search-box').hidden = false;
filterProfiles();
