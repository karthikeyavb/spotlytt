fetch('http://localhost:5000/api/posts')
    .then(res => res.text())
    .then(console.log)
    .catch(console.error);

fetch('http://localhost:5000/api/notifications/260c2920-becc-49db-a9e8-5165eb4255f0')
    .then(res => res.text())
    .then(console.log)
    .catch(console.error);
