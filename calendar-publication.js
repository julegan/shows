(() => {
  const note = document.getElementById('calendarFreshness');
  if (!note) return;
  fetch('./calendar-publication.json', {cache:'no-store'})
    .then(response => response.ok ? response.json() : null)
    .then(publication => {
      if (!publication?.publishedAt || !/^[a-f0-9]{64}$/.test(publication.datasetSha256)) return;
      const date = new Date(publication.publishedAt);
      if (!Number.isFinite(date.valueOf())) return;
      const time = note.querySelector('time');
      time.dateTime = date.toISOString();
      time.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone:'America/Los_Angeles', month:'short', day:'numeric', year:'numeric',
        hour:'numeric', minute:'2-digit', timeZoneName:'short'
      }).format(date);
      note.hidden = false;
    }).catch(() => {});
})();
