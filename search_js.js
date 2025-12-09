const fs = require('fs');

try {
    const content = fs.readFileSync('temp_main.js', 'utf8');
    console.log(`File size: ${content.length} characters`);

    const terms = ['authToken', 'token', 'localStorage', 'sessionStorage', 'getItem', 'setItem', 'role', 'user'];

    terms.forEach(term => {
        const index = content.indexOf(term);
        if (index !== -1) {
            console.log(`Found '${term}' at index ${index}`);
            // Find ALL occurrences or just first? First is enough to confirm existence.
            const start = Math.max(0, index - 50);
            const end = Math.min(content.length, index + 50);
            console.log(`Context: ...${content.substring(start, end)}...`);
        } else {
            console.log(`'${term}' NOT FOUND`);
        }
    });
} catch (e) {
    console.error(e);
}
