const content = document.getElementById("blog-content");

// Load and convert blog markdown, then add the interactive parts
fetch("blog/blog.md")
    .then(response => response.text())
    .then(markdown => {
        const converter = new showdown.Converter({ tables: true });
        content.innerHTML = converter.makeHtml(markdown);
        buildToc();
        setupCopy();
        // The sections did not exist yet when the browser looked for the link's target
        if (location.hash) {
            const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (target) location.replace(location.hash);
        }
    });

// Table of contents (wide screens) and reading progress
function buildToc() {
    const headings = [...content.querySelectorAll("h3")];
    const list = document.createElement("ul");
    const links = headings.map(h => {
        const a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent.trim();
        const li = document.createElement("li");
        li.append(a);
        list.append(li);
        return a;
    });
    document.getElementById("toc").append(list);

    const bar = document.getElementById("progress");
    const update = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
        let current = 0;
        headings.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) current = i; });
        links.forEach((a, i) => a.classList.toggle("active", i === current));
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
}

// Copy button on the BibTeX entry
function setupCopy() {
    content.querySelectorAll("pre").forEach(pre => {
        const box = document.createElement("div");
        box.className = "code-box";
        pre.replaceWith(box);
        const button = document.createElement("button");
        button.className = "copy";
        button.textContent = "Copy";
        button.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(pre.textContent.trim());
                button.textContent = "Copied";
            } catch {
                button.textContent = "Copy failed";
            }
            setTimeout(() => { button.textContent = "Copy"; }, 1500);
        });
        box.append(pre, button);
    });
}
