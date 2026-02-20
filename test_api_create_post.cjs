// Native fetch is available in Node 18+

async function testApiCreatePost() {
    console.log("Testing API POST /api/posts...");

    // We need a valid user ID. Let's hardcode the one we found earlier or fetch it if we could (but we can't easily without supabase client here, so let's use the one from known output)
    // From previous step output: '1dfb154a-0e4c-4e97-b043-258258d93d03'
    const userId = '1dfb154a-0e4c-4e97-b043-258258d93d03';

    const postData = {
        userId: userId,
        title: "API Test Audio Post",
        description: "audio_only",
        skillCategory: "Testing",
        tags: ["api-test"],
        mediaType: "audio",
        mediaUrl: "blob:http://localhost:5173/fake-api-url",
        location: "Test City"
    };

    try {
        const response = await fetch('http://localhost:5000/api/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(postData)
        });

        const status = response.status;
        const data = await response.json();

        console.log(`Response Status: ${status}`);
        console.log("Response Body:", data);

        if (status >= 200 && status < 300) {
            console.log("✅ API Create Success!");
        } else {
            console.log("❌ API Create Failed!");
        }

    } catch (error) {
        console.error("Fetch error:", error);
    }
}

testApiCreatePost();
