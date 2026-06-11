const fs = require('fs');

const talks = JSON.parse(fs.readFileSync('talks.json', 'utf8'));

function formatTime(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}:${m.toString().padStart(2, '0')}`;
}

let currentTime = 10 * 60; // 10:00 AM in minutes
const talkDuration = 60;
const transitionDuration = 10;
const lunchDuration = 60;

const schedule = [];

talks.forEach((talk, index) => {
    const startTime = currentTime;
    const endTime = startTime + talkDuration;
    
    schedule.push({
        ...talk,
        start: formatTime(startTime),
        end: formatTime(endTime),
        type: 'talk'
    });

    currentTime = endTime;

    if (index === 2) {
        // Lunch after talk 3
        const lunchStart = currentTime;
        const lunchEnd = lunchStart + lunchDuration;
        schedule.push({
            title: "Lunch Break",
            start: formatTime(lunchStart),
            end: formatTime(lunchEnd),
            type: 'break'
        });
        currentTime = lunchEnd;
    } else if (index < talks.length - 1) {
        // Transition break
        currentTime += transitionDuration;
    }
});

const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TechTalks 2026 - 1-Day Technical Event</title>
    <style>
        :root {
            --primary: #2563eb;
            --primary-light: #dbeafe;
            --text-main: #1e293b;
            --text-muted: #64748b;
            --bg-body: #f8fafc;
            --bg-card: #ffffff;
            --border: #e2e8f0;
            --shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: var(--bg-body);
            color: var(--text-main);
            line-height: 1.5;
            padding-bottom: 4rem;
        }

        header {
            background-color: var(--bg-card);
            border-bottom: 1px solid var(--border);
            padding: 2rem 1rem;
            text-align: center;
            position: sticky;
            top: 0;
            z-index: 100;
            box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
        }

        .header-content {
            max-width: 800px;
            margin: 0 auto;
        }

        h1 {
            font-size: 2.25rem;
            font-weight: 800;
            color: var(--primary);
            margin-bottom: 0.5rem;
        }

        .subtitle {
            color: var(--text-muted);
            margin-bottom: 1.5rem;
        }

        .search-container {
            position: relative;
            max-width: 500px;
            margin: 0 auto;
        }

        #categorySearch {
            width: 100%;
            padding: 0.75rem 1rem;
            border: 1px solid var(--border);
            border-radius: 0.5rem;
            font-size: 1rem;
            outline: none;
            transition: border-color 0.2s, box-shadow 0.2s;
        }

        #categorySearch:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 3px var(--primary-light);
        }

        main {
            max-width: 800px;
            margin: 2rem auto;
            padding: 0 1rem;
        }

        .schedule-list {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
        }

        .item {
            background-color: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: 0.75rem;
            padding: 1.5rem;
            box-shadow: var(--shadow);
            transition: transform 0.2s, opacity 0.3s, max-height 0.3s;
            overflow: hidden;
        }

        .item.hidden {
            opacity: 0;
            max-height: 0;
            padding: 0;
            margin: 0;
            border: none;
            pointer-events: none;
        }

        .item.break {
            background-color: var(--primary-light);
            border-color: #bfdbfe;
            padding: 1rem 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            color: var(--primary);
            box-shadow: none;
        }

        .time-box {
            font-weight: 700;
            color: var(--primary);
            font-size: 0.875rem;
            margin-bottom: 0.5rem;
            display: inline-block;
            background: var(--primary-light);
            padding: 0.25rem 0.75rem;
            border-radius: 9999px;
        }

        .item.break .time-box {
            margin-bottom: 0;
            margin-right: 1rem;
        }

        .talk-title {
            font-size: 1.5rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
        }

        .speakers {
            font-weight: 500;
            color: var(--text-main);
            margin-bottom: 0.75rem;
        }

        .speakers::before {
            content: "🎙️ ";
        }

        .description {
            color: var(--text-muted);
            font-size: 0.95rem;
            margin-bottom: 1rem;
        }

        .categories {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
        }

        .category-tag {
            background-color: #f1f5f9;
            color: #475569;
            padding: 0.2rem 0.6rem;
            border-radius: 4px;
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.025em;
        }

        @media (max-width: 640px) {
            h1 { font-size: 1.75rem; }
            .talk-title { font-size: 1.25rem; }
        }
    </style>
</head>
<body>

<header>
    <div class="header-content">
        <h1>TechTalks 2026</h1>
        <p class="subtitle">June 11, 2026 • 10:00 AM - 5:40 PM</p>
        <div class="search-container">
            <input type="text" id="categorySearch" placeholder="Search by category (e.g. AI, Rust, Web)...">
        </div>
    </div>
</header>

<main>
    <div class="schedule-list" id="schedule">
        \${schedule.map(item => \`
            <div class="item \${item.type}" data-categories="\${item.categories ? item.categories.join(',').toLowerCase() : ''}">
                <div class="time-box">\${item.start} - \${item.end}</div>
                \${item.type === 'talk' ? \`
                    <h2 class="talk-title">\${item.title}</h2>
                    <div class="speakers">\${item.speakers.join(', ')}</div>
                    <p class="description">\${item.description}</p>
                    <div class="categories">
                        \${item.categories.map(cat => \`<span class="category-tag">\${cat}</span>\`).join('')}
                    </div>
                \` : \`
                    <span>\${item.title}</span>
                \`}
            </div>
        \`).join('')}
    </div>
</main>

<script>
    const searchInput = document.getElementById('categorySearch');
    const scheduleItems = document.querySelectorAll('.item.talk');

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        
        scheduleItems.forEach(item => {
            const categories = item.getAttribute('data-categories');
            if (query === '' || categories.includes(query)) {
                item.classList.remove('hidden');
            } else {
                item.classList.add('hidden');
            }
        });
    });
</script>

</body>
</html>
\`;

fs.writeFileSync('index.html', html);
console.log('index.html generated successfully.');
