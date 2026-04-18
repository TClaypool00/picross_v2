/*
Game Logic:
1 = Fill
0 = X

*/

let valueJSON;
let autoString;
let wrongGuesses = 0;
let numberOfElements = 0;
let numberOfFilledSquares = 0;
let numArray = [];
let globalArray = [];
let divString = '';
let timer;
let seconds = 0;
let timerDiv;
let startButton;
let stopButton;
let resetButton;
let buttonsContainer;
let optionsDiv;

//#region File Handling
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
//#endregion

//#region Timer Functions
function startTimer() {
    timer = setInterval(() => {
        seconds += valueJSON.timer.interval;
        timerDiv.innerHTML = formatTime(seconds);
    }, valueJSON.timer.intervalTime);

    generateOptionButtons(false, true, true);
}

function stopTimer() {
    clearInterval(timer);
    timer = undefined;

    generateOptionButtons(true, false, true);
}

function resetTimer() {
    stopTimer();
    seconds = valueJSON.timer.initialSeconds;
    timerDiv.innerHTML = formatTime(seconds);
    resetGame();
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / valueJSON.timer.secondsInMinute);
    const remainingSeconds = seconds % valueJSON.timer.secondsInMinute;

    return `${minutes}:${remainingSeconds < valueJSON.timer.lessThanTenSeconds ? valueJSON.timer.initialSeconds : valueJSON.emptyString}${remainingSeconds}`;
}
//#endregion

//#region Board Generation
function generateBoard(boardOption, containerDiv) {
    containerDiv.classList.add(valueJSON.classNames.container);
    const boardDiv = document.createElement(divString);
    boardDiv.id = boardOption.className;
    boardDiv.classList.add(valueJSON.classNames.containerChild);
    autoString = valueJSON.emptyString;

    containerDiv.appendChild(boardDiv)
    document.body.appendChild(containerDiv);

    for (let a = 0; a < boardOption.length + 1; a++) {
        autoString += valueJSON.autoString;

        if (a !== boardOption.length + 1) {
            autoString += valueJSON.spaceString;
        }

        for (let b = 0; b < boardOption.height + 1; b++) {
            const picrossElement = document.createElement(divString);

            if (b > 0 && a < boardOption.height) {
                picrossElement.classList.add(valueJSON.classNames.picrossElement);
                addElementClasses(picrossElement, a, b, boardOption);
                
                let fillSquare = Math.floor(Math.random() * 2) == 1;

                if (fillSquare === true) {
                    numberOfElements += 1;
                }

                numArray.push(fillSquare);


                setupClickListener(picrossElement, fillSquare);
                setupContextMenuListener(picrossElement, fillSquare);
            } else if (b === 0) {
                picrossElement.classList.add(valueJSON.classNames.horizontalGroup);
            } else {
                picrossElement.classList.add(valueJSON.classNames.verticalGroup);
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

function populateHorizontalGroups()  {
    const horizontalGroups = document.getElementsByClassName(valueJSON.classNames.horizontalGroup);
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
                horizontalGroups[a].innerHTML += count + valueJSON.spaceString;
            }
            
        }
        count = 0;
    }
}

function populateVerticalGroups() {
    const verticalGroups = document.getElementsByClassName(valueJSON.classNames.verticalGroup);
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
                verticalGroups[a].innerHTML += count + valueJSON.htmlElements.break;
            }
        }

        count = 0;
    }
}

//#region Helper Functions
function addElementClasses(picrossElement, a, b, boardOption) {
    if (a === 0) {
        picrossElement.classList.add(valueJSON.classNames.top);
        if (b === 1) {
            picrossElement.classList.add(valueJSON.classNames.left);
        } else if (b === boardOption.height) {
            picrossElement.classList.add(valueJSON.classNames.right);
        }
    } else if (b === 1) {
        picrossElement.classList.add(valueJSON.classNames.left);
        if (a === boardOption.height - 1) {
            picrossElement.classList.add(valueJSON.classNames.bottom);
        }
    } else if (b === boardOption.height) {
        picrossElement.classList.add(valueJSON.classNames.right);
        if (a === boardOption.height - 1) {
            picrossElement.classList.add(valueJSON.classNames.bottom);
        }
    } else if (a === boardOption.height - 1) {
        picrossElement.classList.add(valueJSON.classNames.bottom);
    }
}

function setupClickListener(picrossElement, fillSquare) {
    picrossElement.addEventListener(valueJSON.eventTypes.click, (e) => {
        e.preventDefault();

        if (numberOfFilledSquares === 0 && timer === undefined)  {
            startTimer();
            generateOptionButtons(false, true, true);
        }

        if (timer && !picrossElement.classList.contains(valueJSON.classNames.fill)) {
            if (fillSquare) {
                picrossElement.classList.add(valueJSON.classNames.fill);
                numberOfFilledSquares += 1;
            } else {
                picrossElement.innerHTML = valueJSON.xString;
                wrongGuesses += 1;
            }
        }

        endGame();
    });
}

function setupContextMenuListener(picrossElement, fillSquare) {
    picrossElement.addEventListener(valueJSON.eventTypes.contextMenu, (e) => {
        e.preventDefault();

        if (timer === undefined)  {
            startTimer();
            generateOptionButtons(false, true, true);
        }

        if (timer && picrossElement.innerHTML === valueJSON.emptyString) {
            if (fillSquare) {
                picrossElement.classList.add(valueJSON.classNames.fill);
                wrongGuesses += 1;
            } else {
                picrossElement.innerHTML = valueJSON.xString;
            }
        }

        endGame();
    });
}
//#endregion
//#endregion

//#region Game Option Functions
function showEndGameMessage() {
    const overLayDiv = document.createElement(divString);
    overLayDiv.id = 'endGameDiv';
    overLayDiv.classList.add('overlay');

    const popupDiv = document.createElement(divString);
    popupDiv.classList.add('popup');
    popupDiv.innerHTML = `Congratulations! You completed the puzzle in ${formatTime(seconds)} with ${wrongGuesses} wrong guesses!`;

    const startOverButton = document.createElement(valueJSON.htmlElements.button);
    startOverButton.id = valueJSON.ids.startOverButton;
    startOverButton.innerHTML = valueJSON.startOverButton.text;
    startOverButton.classList.add(valueJSON.classNames.button);

    overLayDiv.appendChild(popupDiv);
    popupDiv.appendChild(startOverButton);
    document.body.appendChild(overLayDiv);
}

function createGameOptions(containerDiv) {
    optionsDiv = document.createElement(divString);
    optionsDiv.id = valueJSON.ids.options;
    optionsDiv.classList.add(valueJSON.classNames.containerChild);


    timerDiv = document.createElement(divString);
    timerDiv.id = valueJSON.ids.timer;
    timerDiv.innerHTML = formatTime(seconds);

    optionsDiv.appendChild(timerDiv);
    containerDiv.appendChild(optionsDiv);
}

function generateOptionButtons(enableStartButton, enableStopButton, enableResetButton) {
    if (!buttonsContainer)  {
        buttonsContainer = document.createElement(divString);
        buttonsContainer.id = valueJSON.ids.buttonsContainer;
    }

    if (enableStartButton !== undefined) {
        if (enableStartButton === true && !startButton) {
            startButton = document.createElement(valueJSON.htmlElements.button);
            startButton.id = valueJSON.ids.startButton;
            startButton.innerHTML = valueJSON.timer.buttons.start;
            startButton.classList.add(valueJSON.classNames.button);
            startButton.addEventListener(valueJSON.eventTypes.click, startTimer);
            buttonsContainer.appendChild(startButton);
        } else if (enableStartButton === false && startButton) {
            startButton.removeEventListener(valueJSON.eventTypes.click, startTimer);
            startButton.remove();
            startButton = undefined;
        }
    }

    if (enableResetButton !== undefined) {
        if (enableResetButton === true && !resetButton) {
            resetButton = document.createElement(valueJSON.htmlElements.button);
            resetButton.id = valueJSON.ids.resetButton;
            resetButton.innerHTML = valueJSON.timer.buttons.reset;
            resetButton.classList.add(valueJSON.classNames.button);
            resetButton.addEventListener(valueJSON.eventTypes.click, resetTimer);
            buttonsContainer.appendChild(resetButton);
        } else if (enableResetButton === false && resetButton) {
            resetButton.removeEventListener(valueJSON.eventTypes.click, resetTimer);
            resetButton.remove();
            resetButton = undefined;
        }
    }

    if (enableStopButton !== undefined) {
        if (enableStopButton === true && !stopButton) {
            stopButton = document.createElement(valueJSON.htmlElements.button);
            stopButton.id = valueJSON.ids.stopButton;
            stopButton.innerHTML = valueJSON.timer.buttons.stop;
            stopButton.classList.add(valueJSON.classNames.button);
            stopButton.addEventListener(valueJSON.eventTypes.click, stopTimer);
            buttonsContainer.appendChild(stopButton);
        } else if (enableStopButton === false && stopButton) {
            stopButton.removeEventListener(valueJSON.eventTypes.click, stopTimer);
            stopButton.remove();
            stopButton = undefined;
        }
    }

    if (buttonsContainer) {
        optionsDiv.appendChild(buttonsContainer);
    }
}
//#endregion

//#region Game Functions
function endGame() {
    if (timer && numberOfFilledSquares === numberOfElements) {
        stopTimer();
        showEndGameMessage();
        finishGame();
    }
}

function resetGame() {
    const picrossElements = document.getElementsByClassName(valueJSON.classNames.picrossElement);

    for (let i = 0; i < picrossElements.length; i++) {
        const element = picrossElements[i];
        
        if (element.classList.contains(valueJSON.classNames.fill)) {
            element.classList.remove(valueJSON.classNames.fill);
        }

        element.innerHTML = valueJSON.emptyString;
    }

    wrongGuesses = 0;
    numberOfFilledSquares = 0;
}

function finishGame() {
    const picrossElements = document.getElementsByClassName(valueJSON.classNames.picrossElement);
    for (let i = 0; i < picrossElements.length; i++) {
        const element = picrossElements[i];

        if (!element.classList.contains(valueJSON.classNames.fill) && element.innerHTML === valueJSON.emptyString) {
            element.innerHTML = valueJSON.xString;
        }
    }
}
//#endregion

document.addEventListener('DOMContentLoaded', async () => {
    valueJSON = await readFile();
    const title = valueJSON.title;
    divString = valueJSON.htmlElements.div;

    document.title = title;
    const ttileH1 = document.createElement(valueJSON.htmlElements.h1);
    ttileH1.innerHTML = title;

    document.body.appendChild(ttileH1);

    const containerDiv = document.createElement(divString);

    generateBoard(valueJSON.board, containerDiv);
    populateHorizontalGroups();
    populateVerticalGroups();
    createGameOptions(containerDiv);
});