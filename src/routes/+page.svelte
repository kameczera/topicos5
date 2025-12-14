<script>
    import { onMount, afterUpdate } from 'svelte';

    let language = 'English';
    let level = 'Intermediate';
    let messageInput = '';
    let messages = [];
    let isLoading = false;
    let suggestedMaterials = [];
    let showMaterials = false;
    let chatContainer;

    // Load history from localStorage on mount
    onMount(() => {
        const saved = localStorage.getItem('chatHistory');
        if (saved) {
            messages = JSON.parse(saved);
        }
    });

    // Auto-scroll to bottom
    afterUpdate(() => {
        if (chatContainer) {
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }
    });

    async function sendMessage() {
        if (!messageInput.trim()) return;

        const userMsg = { role: 'user', content: messageInput };
        messages = [...messages, userMsg];
        const currentInput = messageInput;
        messageInput = '';
        isLoading = true;

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: currentInput,
                    history: messages.slice(0, -1), // Send history excluding current new message (handled by backend logic usually, but here we send context)
                    language,
                    level
                })
            });

            const data = await response.json();
            
            if (data.response) {
                messages = [...messages, { role: 'model', content: data.response }];
            } else {
                messages = [...messages, { role: 'model', content: 'Error: Could not get response.' }];
            }
        } catch (e) {
            console.error(e);
            messages = [...messages, { role: 'model', content: 'Error: Network issue.' }];
        } finally {
            isLoading = false;
            localStorage.setItem('chatHistory', JSON.stringify(messages));
        }
    }

    async function fetchOpenData() {
        // Simulating a fetch to an Open Data Portal
        // In a real scenario: fetch(`https://dados.gov.br/api/publico/conjuntos-dados?q=${language}`)
        showMaterials = true;
        suggestedMaterials = [
            { title: `Public Domain ${language} Literature`, description: 'Classic books available for free.', url: '#' },
            { title: `${language} Grammar Datasets`, description: 'Structured data about grammar rules.', url: '#' },
            { title: 'Cultural Heritage Archives', description: `Historical documents in ${language}.`, url: '#' }
        ];
    }

    function clearHistory() {
        messages = [];
        localStorage.removeItem('chatHistory');
    }
</script>

<main class="container">
    <header>
        <h1>AI Language Tutor</h1>
        <div class="controls">
            <select bind:value={language}>
                <option>English</option>
                <option>Spanish</option>
                <option>French</option>
                <option>Portuguese</option>
            </select>
            <select bind:value={level}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
            </select>
            <button on:click={clearHistory} class="secondary">Clear Chat</button>
        </div>
    </header>

    <div class="chat-area" bind:this={chatContainer}>
        {#if messages.length === 0}
            <div class="welcome">
                <p>Hello! I am your {language} tutor. Start by saying hi!</p>
            </div>
        {/if}
        {#each messages as msg}
            <div class="message {msg.role}">
                <div class="bubble">
                    {@html msg.content.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}
                </div>
            </div>
        {/each}
        {#if isLoading}
            <div class="message model">
                <div class="bubble typing">Typing...</div>
            </div>
        {/if}
    </div>

    <div class="input-area">
        <input 
            type="text" 
            bind:value={messageInput} 
            placeholder="Type your message..." 
            on:keydown={e => e.key === 'Enter' && sendMessage()}
        />
        <button on:click={sendMessage} disabled={isLoading}>Send</button>
    </div>

    <div class="materials-section">
        <button class="outline" on:click={fetchOpenData}>Suggested Materials (Open Data)</button>
        {#if showMaterials}
            <div class="cards">
                {#each suggestedMaterials as item}
                    <div class="card">
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                        <a href={item.url} target="_blank">Access Resource</a>
                    </div>
                {/each}
            </div>
        {/if}
    </div>
</main>

<style>
    :global(body) {
        font-family: sans-serif;
        margin: 0;
        background: #f4f4f9;
    }
    .container {
        max-width: 800px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        height: 100vh;
        background: white;
        box-shadow: 0 0 20px rgba(0,0,0,0.1);
    }
    header {
        padding: 1rem;
        background: #6200ea;
        color: white;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .controls {
        display: flex;
        gap: 0.5rem;
    }
    .chat-area {
        flex: 1;
        overflow-y: auto;
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    .message {
        display: flex;
    }
    .message.user {
        justify-content: flex-end;
    }
    .message.model {
        justify-content: flex-start;
    }
    .bubble {
        max-width: 70%;
        padding: 0.8rem 1.2rem;
        border-radius: 1rem;
        line-height: 1.4;
    }
    .user .bubble {
        background: #6200ea;
        color: white;
        border-bottom-right-radius: 0.2rem;
    }
    .model .bubble {
        background: #e0e0e0;
        color: #333;
        border-bottom-left-radius: 0.2rem;
    }
    .input-area {
        padding: 1rem;
        border-top: 1px solid #eee;
        display: flex;
        gap: 0.5rem;
    }
    input {
        flex: 1;
        padding: 0.8rem;
        border: 1px solid #ddd;
        border-radius: 0.5rem;
    }
    button {
        padding: 0.8rem 1.5rem;
        background: #6200ea;
        color: white;
        border: none;
        border-radius: 0.5rem;
        cursor: pointer;
    }
    button:disabled {
        background: #ccc;
    }
    button.secondary {
        background: rgba(255,255,255,0.2);
    }
    button.outline {
        background: transparent;
        border: 2px solid #6200ea;
        color: #6200ea;
        width: 100%;
        margin-top: 0.5rem;
    }
    .materials-section {
        padding: 1rem;
        background: #f9f9f9;
        border-top: 1px solid #eee;
    }
    .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-top: 1rem;
    }
    .card {
        background: white;
        padding: 1rem;
        border-radius: 0.5rem;
        box-shadow: 0 2px 5px rgba(0,0,0,0.05);
    }
    .card h3 { margin-top: 0; font-size: 1rem; }
    .card a { color: #6200ea; text-decoration: none; font-weight: bold; }
</style>
