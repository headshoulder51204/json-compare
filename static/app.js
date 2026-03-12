// Initialize jsondiffpatch
const instance = jsondiffpatch.create({
    objectHash: function(obj) {
        return obj._id || obj.id;
    },
    arrays: {
        detectMove: true,
        includeValueOnMove: false
    },
    textDiff: {
        minLength: 60
    }
});

const leftTextarea = document.getElementById('left-json');
const rightTextarea = document.getElementById('right-json');
const visualDiff = document.getElementById('visual-diff');
const leftStatus = document.getElementById('left-status');
const rightStatus = document.getElementById('right-status');
const formatBtn = document.getElementById('format-btn');
const clearBtn = document.getElementById('clear-btn');

let debounceTimer;

function preprocessJSON(str) {
    if (!str) return '';
    // Basic conversion of ' to " for keys/values
    // Note: This is a simple regex and might not handle all edge cases, 
    // but works for most "loose" JSON common in logs.
    if (str.includes("'")) {
        return str.replace(/'/g, '"');
    }
    return str;
}

function updateDiff() {
    let leftVal = leftTextarea.value.trim();
    let rightVal = rightTextarea.value.trim();

    if (!leftVal && !rightVal) {
        visualDiff.innerHTML = '<div class="empty-state">Enter JSON data above to see the differences.</div>';
        return;
    }

    let leftObj, rightObj;
    let valid = true;

    // Check for single quotes and show warning
    if (leftVal.includes("'")) {
        leftStatus.textContent = "Warning: Single quotes used. JSON converted.";
        leftStatus.className = "status warning";
        leftVal = preprocessJSON(leftVal);
    }
    
    if (rightVal.includes("'")) {
        rightStatus.textContent = "Warning: Single quotes used. JSON converted.";
        rightStatus.className = "status warning";
        rightVal = preprocessJSON(rightVal);
    }

    try {
        leftObj = leftVal ? JSON.parse(leftVal) : {};
        if (!leftVal.includes("'")) {
            leftStatus.textContent = 'Valid';
            leftStatus.className = 'status valid';
        }
    } catch (e) {
        leftStatus.textContent = 'Invalid JSON';
        leftStatus.className = 'status invalid';
        valid = false;
    }

    try {
        rightObj = rightVal ? JSON.parse(rightVal) : {};
        if (!rightVal.includes("'")) {
            rightStatus.textContent = 'Valid';
            rightStatus.className = 'status valid';
        }
    } catch (e) {
        rightStatus.textContent = 'Invalid JSON';
        rightStatus.className = 'status invalid';
        valid = false;
    }

    if (!valid) {
        visualDiff.innerHTML = '<div class="empty-state" style="color: var(--error-color)">Please fix the JSON errors to see the comparison.</div>';
        return;
    }

    const delta = instance.diff(leftObj, rightObj);
    
    if (!delta) {
        visualDiff.innerHTML = '<div class="empty-state" style="color: var(--success-color)">✓ Files are identical.</div>';
    } else {
        visualDiff.innerHTML = jsondiffpatch.formatters.html.format(delta, leftObj);
    }

    // Alert for single quotes if formatting might be needed
    if (leftTextarea.value.includes("'") || rightTextarea.value.includes("'")) {
        console.warn("Single quotes detected. Consider clicking 'Auto Format' to normalize to standard JSON.");
    }
}

function debounceUpdate() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(updateDiff, 300);
}

leftTextarea.addEventListener('input', debounceUpdate);
rightTextarea.addEventListener('input', debounceUpdate);

formatBtn.addEventListener('click', () => {
    try {
        let leftInput = leftTextarea.value.trim();
        let rightInput = rightTextarea.value.trim();

        if (leftInput) {
            const obj = JSON.parse(preprocessJSON(leftInput));
            leftTextarea.value = JSON.stringify(obj, null, 4);
        }
        if (rightInput) {
            const obj = JSON.parse(preprocessJSON(rightInput));
            rightTextarea.value = JSON.stringify(obj, null, 4);
        }
        updateDiff();
    } catch (e) {
        alert('Cannot format invalid JSON. Check your syntax.');
    }
});

clearBtn.addEventListener('click', () => {
    leftTextarea.value = '';
    rightTextarea.value = '';
    updateDiff();
});

// Initial placeholder examples
leftTextarea.value = JSON.stringify({
    "project": "Log Compare",
    "version": "1.0.0",
    "features": ["json", "real-time", "visual-diff"],
    "active": true
}, null, 4);

rightTextarea.value = JSON.stringify({
    "project": "Log Compare",
    "version": "1.1.0",
    "features": ["json", "real-time", "visual-diff", "history"],
    "active": false,
    "new_field": "added"
}, null, 4);

updateDiff();
