fetch('http://localhost:5000/api/posts')
    .then(res => {
        console.log("Posts status:", res.status);
        return res.text();
    })
    .then(text => console.log("Posts response length:", text.length))
    .catch(console.error);
