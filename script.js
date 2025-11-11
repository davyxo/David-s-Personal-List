document.addEventListener("DOMContentLoaded", function() {
    const container = document.querySelector(".main-video-div");

    // Wrap images in a .thumb div to standardize appearance
    // helper to standardize a single card: add attrs, wrap img in .thumb and anchor
    function standardizeCard(div) {
        if (!div || !div.querySelector) return;
        const img = div.querySelector('img');
        if (!img) return;

        // performance attrs
        img.setAttribute('loading', 'lazy');
        img.setAttribute('decoding', 'async');

        // ensure .thumb wrapper
        let thumb = div.querySelector('.thumb');
        if (!thumb) {
            thumb = document.createElement('div');
            thumb.className = 'thumb';
            img.parentNode.insertBefore(thumb, img);
            thumb.appendChild(img);
        }

        // ensure anchor around thumb - but do NOT open full-size in a new tab.
        // Make the anchor act like a non-navigating button (prevent default navigation).
        const parent = thumb.parentElement;
        if (!parent || !parent.classList || !parent.classList.contains('thumb-link')) {
            const a = document.createElement('a');
            a.className = 'thumb-link';
            a.href = '#';
            a.setAttribute('role', 'button');
            // prevent navigation; keep it as a semantic clickable area for future hooks
            a.addEventListener('click', (e) => e.preventDefault());
            thumb.parentNode.insertBefore(a, thumb);
            a.appendChild(thumb);
        }
    }

    if (container) {
        const videoDivs = Array.from(container.querySelectorAll('.video-div'));
        videoDivs.forEach(div => standardizeCard(div));
    }

    // Function to sort and append the images
    function sortImages() {
        const videoDivs = Array.from(container.getElementsByClassName("video-div"));

        videoDivs.sort((a, b) => {
            const labelA = a.querySelector("p").innerText.toUpperCase();
            const labelB = b.querySelector("p").innerText.toUpperCase();
            return labelA.localeCompare(labelB);
        });

        videoDivs.forEach(label => container.appendChild(label));
    }

    // Initial sort
    sortImages();

    // Add fade-in on scroll using IntersectionObserver
    const allCards = container ? Array.from(container.querySelectorAll('.video-div')) : [];
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    allCards.forEach(c => io.observe(c));

    // Mutation observer to watch for added nodes
    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            if (mutation.addedNodes.length) {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === 1 && node.classList && node.classList.contains('video-div')) {
                        // standardize new card, observe it, then re-sort
                        standardizeCard(node);
                        io.observe(node);
                    }
                });
                sortImages();
            }
        });
    });

    if (container) observer.observe(container, { childList: true });

    // Function to add a new video div
    window.addNewVideo = function(imgSrc, altText, labelText) {
        const newDiv = document.createElement("div");
        newDiv.className = "video-div";
        
        const img = document.createElement("img");
        img.src = imgSrc;
        img.alt = altText;
        
        const p = document.createElement("p");
        p.innerText = labelText;
        
        newDiv.appendChild(img);
        newDiv.appendChild(p);

        container.appendChild(newDiv);

        // standardize, observe and sort
        standardizeCard(newDiv);
        io.observe(newDiv);
        sortImages();
    }
});



// footer

document.addEventListener("DOMContentLoaded", function() {
    const currentYear = new Date().getFullYear();
    document.getElementById("copyright-year").textContent = currentYear;
});
