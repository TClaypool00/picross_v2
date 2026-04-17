/*
Game Logic:
1 = Fill
0 = X

*/

let valueJSON;
let autoString;
let wrongGuesses = 0;
let numberOfElements = 0;
let numberOfGuesses = 0;
let gameEnded = false;
let numArray = [];
let globalArray = [];

async function readFile() {
    return fetch('./app.json')
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP: error. Status: ${response.status}`)
            }

            return response.json();
        })
        .then(data => {
            return data;
        });
}

function addElementClasses(picrossElement, a, b, boardOption) {
    if (a === 0) {
        picrossElement.classList.add('top');
        if (b === 1) {
            picrossElement.classList.add('left');
        } else if (b === boardOption.height) {
            picrossElement.classList.add('right');
        }
    } else if (b === 1) {
        picrossElement.classList.add('left');
        if (a === boardOption.height - 1) {
            picrossElement.classList.add('bottom');
        }
    } else if (b === boardOption.height) {
        picrossElement.classList.add('right');
        if (a === boardOption.height - 1) {
            picrossElement.classList.add('bottom');
        }
    } else if (a === boardOption.height - 1) {
        picrossElement.classList.add('bottom');
    }
}

function setupClickListener(picrossElement, fillSquare) {
    picrossElement.addEventListener('click', (e) => {
        e.preventDefault();

        if (!gameEnded && !picrossElement.classList.contains('fill')) {
            if (fillSquare) {
                picrossElement.classList.add('fill');
            } else {
                picrossElement.innerHTML = 'X';
                wrongGuesses += 1;
            }

            numberOfGuesses += 1;
        }

        endGame();
    });
}

function setupContextMenuListener(picrossElement, fillSquare) {
    picrossElement.addEventListener('contextmenu', (e) => {
        e.preventDefault();

        if (!gameEnded && picrossElement.innerHTML === '') {
            if (fillSquare) {
                picrossElement.classList.add('fill');
                wrongGuesses += 1;
            } else {
                picrossElement.innerHTML = 'X';
            }

            numberOfGuesses += 1;
        }

        endGame();
    });
}

function generateBoard(boardOption) {
    const containerDiv = document.createElement('div');
    containerDiv.classList.add('container')
    const boardDiv = document.createElement('div');
    boardDiv.id = boardOption.className;
    autoString = valueJSON.emptyString;

    containerDiv.appendChild(boardDiv)
    document.body.appendChild(containerDiv);

    for (let a = 0; a < boardOption.length + 1; a++) {
        autoString += valueJSON.autoString;

        if (a !== boardOption.length + 1) {
            autoString += valueJSON.spaceString;
        }

        

        for (let b = 0; b < boardOption.height + 1; b++) {
            const picrossElement = document.createElement('div');

            if (b > 0 && a < boardOption.height) {
                numberOfElements += 1;
                picrossElement.classList.add('picrossElement');
                addElementClasses(picrossElement, a, b, boardOption);
                
                let fillSquare = Math.floor(Math.random() * 2) == 1;

                numArray.push(fillSquare);


                setupClickListener(picrossElement, fillSquare);
                setupContextMenuListener(picrossElement, fillSquare);
            } else if (b === 0) {
                picrossElement.classList.add('horizonalGroup')
            } else {
                picrossElement.classList.add('verticalGroup')
            }

            boardDiv.appendChild(picrossElement);
        }

        if (numArray.length > 0) {
            globalArray.push(numArray);
            numArray = [];
        }
    }

    boardDiv.style.gridTemplateColumns = autoString;
}

function endGame() {
    if (numberOfGuesses === numberOfElements) {
        gameEnded = true;
    }
}

function populateHorizontalGroups()  {
    const horizontalGroups = document.getElementsByClassName('horizonalGroup');
    let count = 0;

    for (let a = 0; a < globalArray.length; a++) {
        const rowArray = globalArray[a];
        for (let b = 0; b < rowArray.length; b++) {
            const element = rowArray[b];
            const nextElement = rowArray[b + 1];

            if (element === true) {
                count += 1;
            } else if (element === false) {
                count = 0;
            }

            if (((nextElement !== undefined && nextElement === false) || nextElement === undefined) && count > 0) {
                horizontalGroups[a].innerHTML += count + '';
            }
            
        }
        count = 0;
    }
}

function populateVerticalGroups() {
    const verticalGroups = document.getElementsByClassName('verticalGroup');
    let count = 0;

    for (let a = 0; a < globalArray[0].length; a++) {
        for (let b = 0; b < globalArray.length; b++) {
            const element = globalArray[b][a];
            let nextElement;

            try {
                nextElement = globalArray[b + 1][a]
            } catch {
                nextElement = undefined;
            }

            if (element === true) {
                count += 1;
            } else if (element === false) {
                count = 0;
            }

            if (((nextElement !== undefined && nextElement === false) || nextElement === undefined) && count > 0) {
                verticalGroups[a].innerHTML += count + '<br />';
            }
        }

        count = 0;
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    valueJSON = await readFile();
    const title = valueJSON.title;

    document.title = title;
    const ttileH1 = document.createElement('h1');
    ttileH1.innerHTML = title;

    document.body.appendChild(ttileH1);

    generateBoard(valueJSON.board);
    populateHorizontalGroups();
    populateVerticalGroups();
});