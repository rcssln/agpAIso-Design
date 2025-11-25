document.addEventListener('DOMContentLoaded', () => {
    const checkForm = document.getElementById('checkForm');
    const urlInput = document.getElementById('urlInput');
    const resultArea = document.getElementById('resultArea');
    const message = document.getElementById('message');
    const feedbackBtn = document.getElementById('feedbackBtn');
    const feedbackInput = document.getElementById('feedbackInput');

function showMessage(text, isError=false){
        message.textContent = text;
        message.style.color = isError ? '#b00020' : '#222';
}

checkForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = urlInput.value.trim();
    if (!url){
      showMessage('Please paste a URL first.', true);
      return;
    }

    resultArea.value = '';
    showMessage('Analyzing...');

    // create form data for backend
    const form = new FormData();
    form.append('url', url);

    try {
      // ML mabain ka agusar python (flask) and try mo i-call dtoy. dapat adda backend exposes /check
        const resp = await fetch('/check', {
        method: 'POST',
        body: form
        });

        if (!resp.ok) {
            const text = await resp.text().catch(()=>null);
            showMessage('Server error: ' + (text || resp.status), true);
        return;
      }

    const data = await resp.json().catch(()=>null);
    if (!data) {
        showMessage('Invalid response from server.', true);
        return;
    }

      // expected: { label: "Fake"|"Real", confidence: 0.87, details: "..." }
    const label = data.label || 'Unknown';
    const conf = (typeof data.confidence === 'number') ? ` (${Math.round(data.confidence*100)}%)` : '';
    const details = data.details || '';

    resultArea.value = `${label}${conf}\n\n${details}`;
    showMessage('Analysis complete.');
    } catch (err) {
        // If backend not running or network error
        showMessage('Could not reach the server. If you have no backend yet, this is expected.', true);
        // For demo, optionally show a mock result:
    }
    });

feedbackBtn.addEventListener('click', async () => {
    const feedback = feedbackInput.value.trim();
    if (!feedback) {
        showMessage('Please type feedback before submitting.', true);
        return;
    }

    showMessage('Submitting feedback...');

    const form = new FormData();
    form.append('feedback', feedback);
    form.append('url', urlInput.value || '');
    form.append('result', resultArea.value || '');

    try {
        const resp = await fetch('/feedback', {
            method: 'POST',
            body: form
    });

    if (!resp.ok) {
        const txt = await resp.text().catch(()=>null);
        showMessage('Server error: ' + (txt || resp.status), true);
        return;
    }

    showMessage('Thank you — feedback submitted.');
    feedbackInput.value = '';
    } catch (err) {
      showMessage('Could not submit feedback: no backend reachable.', true);
    }
  });
});