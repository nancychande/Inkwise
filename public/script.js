
// INKWISE - AI CREATIVE WRITING ASSISTANT

const writingType = document.getElementById("writingType");
const topic = document.getElementById("topic");
const tone = document.getElementById("tone");

const generateButton = document.getElementById("generatePrompt");
const promptResult = document.getElementById("promptResult");
const generatedText = document.getElementById("generatedText");

const copyButton = document.getElementById("copyPrompt");
const copyMessage = document.getElementById("copyMessage");

generateButton.addEventListener("click", function () {
    const selectedType = writingType.value;
    const enteredTopic = topic.value.trim();
    const selectedTone = tone.value;

    if (enteredTopic === "") {
        alert("Please enter a topic first!");
        topic.focus();
        return;
    }

    const prompt = `Act as a creative writing assistant.

Write a ${selectedType} about "${enteredTopic}".

Tone: ${selectedTone}.

Include an attractive title, meaningful language,
original ideas and an engaging presentation.`;

    generatedText.textContent = prompt;
    promptResult.hidden = false;
    copyMessage.textContent = "";

    promptResult.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
});

copyButton.addEventListener("click", async function () {
    try {
        await navigator.clipboard.writeText(generatedText.textContent);
        copyMessage.textContent = "✓ Copied successfully!";
    } catch (error) {
        copyMessage.textContent = "Please copy the text manually.";
    }
});

// INKWISE - WRITING STUDIO (powered by Gemini via the backend)

const studioTopic = document.getElementById("studioTopic");
const studioType = document.getElementById("studioType");
const createWriting = document.getElementById("createWriting");
const writingOutput = document.getElementById("writingOutput");
const writingContent = document.getElementById("writingContent");
const copyWriting = document.getElementById("copyWriting");
const writingMessage = document.getElementById("writingMessage");

createWriting.addEventListener("click", async function () {
    const studioTopicValue = studioTopic.value.trim();
    const type = studioType.value;

    if (studioTopicValue === "") {
        alert("Please enter a topic first!");
        studioTopic.focus();
        return;
    }

    const originalLabel = createWriting.textContent;
    createWriting.disabled = true;
    createWriting.textContent = "Writing...";

    writingOutput.hidden = false;
    writingContent.textContent = "InkWise is writing your piece. This can take a few seconds...";
    writingMessage.textContent = "";

    try {
        const response = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ topic: studioTopicValue, type: type })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        writingContent.textContent = data.text;
    } catch (error) {
        writingContent.textContent = "Sorry, we could not generate your writing. " + error.message;
    } finally {
        createWriting.disabled = false;
        createWriting.textContent = originalLabel;
    }

    writingOutput.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
});

copyWriting.addEventListener("click", async function () {
    try {
        await navigator.clipboard.writeText(writingContent.textContent);
        writingMessage.textContent = "✓ Writing copied successfully!";
    } catch (error) {
        writingMessage.textContent = "Please copy the writing manually.";
    }
});
