/*
Game Logic:
1 = Fill
0 = X

*/

//#region Global Variables
//#region JSON Objects
let valueJSON;
//#endregion

//#region Strings
let autoString;
let divString = '';
//#endregion

//#region Numbers
let wrongGuesses = 0;
let numberOfElements = 0;
let numberOfFilledSquares = 0;
let timer;
let seconds = 0;
let boardHeight = 0;
let boardLength = 0;
//#endregion

//#region  Arrays
let numArray = [];
let globalArray = [];
//#endregion

//#region  HTML Elements
let timerDiv;
let startButton;
let stopButton;
let resetButton;
let buttonsContainer;
let optionsDiv;
let customDemensionsDiv;
let containerDiv;
let boardLengthInput;
let errorDiv;
let preMadePuzzlesSelect;
//#endregion
//#endregion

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

//#region First Screen Load Functions
function firstScreenLoad(containerDiv) {
    const firstScreenDiv = document.createElement(divString);
    firstScreenDiv.id = valueJSON.ids.firstScreen;
    firstScreenDiv.classList.add(valueJSON.classNames.containerChild);

    const selectList = document.createElement(valueJSON.htmlElements.select);
    selectList.name = valueJSON.boardDemension.name;
    selectList.id = valueJSON.boardDemension.name;

    if (!errorDiv) {
        errorDiv = document.createElement(divString);
        errorDiv.classList.add(valueJSON.classNames.error);
    }

    valueJSON.boardDemension.options.forEach(option => {
        const optionElement = document.createElement(valueJSON.htmlElements.option);
        optionElement.innerHTML = option.Text;
        optionElement.value = option.Value;
        selectList.appendChild(optionElement);

    });

    selectList.addEventListener(valueJSON.eventTypes.change, (e) => {
        const selectedValue = e.target.value

        determineBoardDimensions(selectedValue, firstScreenDiv);
    });

    const submitButton = document.createElement(valueJSON.htmlElements.button);
    submitButton.innerHTML = valueJSON.submitButton.text
    submitButton.classList.add(valueJSON.classNames.button);

    submitButton.addEventListener(valueJSON.eventTypes.click, (e) => {
        e.preventDefault();

        if (boardLengthInput === undefined && preMadePuzzlesSelect === undefined && (boardHeight === 0 || boardLength === 0)) {
            determineBoardDimensions(selectList.value, firstScreenDiv);
        }

        boardLengthInput = document.getElementById(valueJSON.ids.boardLength);

        if (errorDiv && errorDiv.innerHTML === valueJSON.emptyString && selectList.value === valueJSON.boardDemension.options[3].Value) {
            validateSubmit(boardLengthInput.value);
        }

        if (selectList.value === valueJSON.boardDemension.options[4].Value) {
            const item = valueJSON.customPuzzles.find(cp => cp.name === preMadePuzzlesSelect.value);
            boardLength = item.puzzleArray[0].length;
            boardHeight = item.puzzleArray.length;
            globalArray = item.puzzleArray;
        }

        if (errorDiv && errorDiv.innerHTML === valueJSON.emptyString) {
            containerDiv.innerHTML = valueJSON.emptyString;
            secondScreenLoad(containerDiv);
        }
    });
    
    firstScreenDiv.appendChild(errorDiv);
    firstScreenDiv.appendChild(selectList);
    firstScreenDiv.appendChild(submitButton);
    containerDiv.appendChild(firstScreenDiv);
}

function determineBoardDimensions(selectedValue, firstScreenDiv)  {
    if (selectedValue === valueJSON.boardDemension.options[2].Value) {
        if (customDemensionsDiv) {
            customDemensionsDiv.remove();
            customDemensionsDiv = undefined;
        }

        if (preMadePuzzlesSelect) {
            preMadePuzzlesSelect.remove();
            preMadePuzzlesSelect = undefined;
        }

        boardLength = Math.floor(Math.random() * (valueJSON.boardDemension.maxLength - valueJSON.boardDemension.minLength + 1)) + valueJSON.boardDemension.minLength;
        boardHeight = boardLength;
    } else if (selectedValue === valueJSON.boardDemension.options[3].Value) {
        if (preMadePuzzlesSelect) {
            preMadePuzzlesSelect.remove();
            preMadePuzzlesSelect = undefined;
        }

        customDemensionsDiv = document.createElement(divString);
        customDemensionsDiv.id = valueJSON.ids.customDemensionsDiv;

        boardLengthInput = document.createElement(valueJSON.htmlElements.input);
        boardLengthInput.name = valueJSON.ids.boardLength;
        boardLengthInput.type = valueJSON.inputTypes.number;
        boardLengthInput.placeholder = valueJSON.boardDemension.placeholders.length;
        boardLengthInput.classList.add(valueJSON.classNames.input);
        boardLengthInput.id = valueJSON.ids.boardLength;

        const boardHeightInput = document.createElement(valueJSON.htmlElements.input);
        boardHeightInput.name = valueJSON.names.boardHeight;
        boardHeightInput.type = valueJSON.inputTypes.number;
        boardHeightInput.placeholder = valueJSON.boardDemension.placeholders.height;
        boardHeightInput.classList.add(valueJSON.classNames.input);
        boardHeightInput.disabled = true;

        customDemensionsDiv.appendChild(boardLengthInput);

        customDemensionsDiv.innerHTML += valueJSON.xString;

        customDemensionsDiv.appendChild(boardHeightInput);
        firstScreenDiv.children[1].after(customDemensionsDiv);
    } else if (selectedValue === valueJSON.boardDemension.options[4].Value) {
        if (customDemensionsDiv) {
            customDemensionsDiv.remove();
            customDemensionsDiv = undefined;
        }

        preMadePuzzlesSelect = document.createElement(valueJSON.htmlElements.select);
        preMadePuzzlesSelect.name = valueJSON.names.preMadePuzzles;
        valueJSON.customPuzzles.forEach(option => {
            const optionElement = document.createElement(valueJSON.htmlElements.option);
            optionElement.innerHTML = option.name;
            optionElement.value = option.name;
            preMadePuzzlesSelect.appendChild(optionElement);
        });

        firstScreenDiv.children[1].after(preMadePuzzlesSelect);

    } else {
        if (customDemensionsDiv) {
            customDemensionsDiv.remove();
            customDemensionsDiv = undefined;
        }

        if (preMadePuzzlesSelect) {
            preMadePuzzlesSelect.remove();
            preMadePuzzlesSelect = undefined;
        }

        const dimensions = selectedValue.split(valueJSON.splitDemenisionValue);
        boardLength = Number(dimensions[0]);
        boardHeight = Number(dimensions[1]);
    }
}

function validateSubmit(input) {
    errorDiv.innerHTML = valueJSON.emptyString;

    if (Number.isNaN(input)) {
        errorDiv.innerHTML = valueJSON.boardDemension.errors.nonNumeric;
    } else if (Number(input) < 5 || Number(input) > 15) {
        errorDiv.innerHTML = valueJSON.boardDemension.errors.outOfRange;
    } else {
        boardHeight = Number(input);
        boardLength = boardHeight;
    }
}
//#endregion

//#region Second Screen Load Functions
function secondScreenLoad(containerDiv) {
    if (globalArray.length === 0) {
        generateBoard(valueJSON.board, containerDiv);
    } else {
        generatePremadePuzzleBoard(valueJSON.board, containerDiv);
    }
    populateHorizontalGroups();
    populateVerticalGroups();
    createGameOptions(containerDiv);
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

    containerDiv.appendChild(boardDiv);

    for (let a = 0; a < boardLength + 1; a++) {
        autoString += valueJSON.autoString;

        if (a !== boardLength+ 1) {
            autoString += valueJSON.spaceString;
        }

        for (let b = 0; b < boardHeight + 1; b++) {
            const picrossElement = document.createElement(divString);

            if (b > 0 && a < boardHeight) {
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

function generatePremadePuzzleBoard(boardOption, containerDiv) {
    containerDiv.classList.add(valueJSON.classNames.container);
    const boardDiv = document.createElement(divString);
    boardDiv.id = boardOption.className;
    boardDiv.classList.add(valueJSON.classNames.containerChild);
    autoString = valueJSON.emptyString;

    containerDiv.appendChild(boardDiv);

    for (let a = 0; a < boardLength + 1; a++) {
        autoString += valueJSON.autoString;

        if (a !== boardLength+ 1) {
            autoString += valueJSON.spaceString;
        }

        for (let b = 0; b < boardHeight + 1; b++) {
            const picrossElement = document.createElement(divString);

            if (b > 0 && a < boardHeight) {
                const arrayItem = globalArray[a][b - 1];
                picrossElement.classList.add(valueJSON.classNames.picrossElement);
                addElementClasses(picrossElement, a, b, boardOption);

                if (arrayItem === true) {
                    numberOfElements += 1;
                }

                setupClickListener(picrossElement, arrayItem);
                setupContextMenuListener(picrossElement, arrayItem);
            } else if (b === 0) {
                picrossElement.classList.add(valueJSON.classNames.horizontalGroup);
            } else {
                picrossElement.classList.add(valueJSON.classNames.verticalGroup);
            }

            boardDiv.appendChild(picrossElement);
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

            if (horizontalGroups[a] && ((nextElement !== undefined && nextElement === false) || nextElement === undefined) && count > 0) {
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

            if (verticalGroups[a] && ((nextElement !== undefined && nextElement === false) || nextElement === undefined) && count > 0) {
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
        } else if (b === boardHeight) {
            picrossElement.classList.add(valueJSON.classNames.right);
        }
    } else if (b === 1) {
        picrossElement.classList.add(valueJSON.classNames.left);
        if (a === boardHeight - 1) {
            picrossElement.classList.add(valueJSON.classNames.bottom);
        }
    } else if (b === boardHeight) {
        picrossElement.classList.add(valueJSON.classNames.right);
        if (a === boardHeight - 1) {
            picrossElement.classList.add(valueJSON.classNames.bottom);
        }
    } else if (a === boardHeight - 1) {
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
                numberOfFilledSquares += 1;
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
    overLayDiv.id = valueJSON.ids.endGameDiv;
    overLayDiv.classList.add(valueJSON.classNames.overlay);

    const popupDiv = document.createElement(divString);
    popupDiv.classList.add(valueJSON.classNames.popup);
    popupDiv.innerHTML = `${valueJSON.endGame.texts[0]}${formatTime(seconds)}${valueJSON.endGame.texts[1]}${wrongGuesses}${valueJSON.endGame.texts[2]}`;

    if (wrongGuesses === 1) {
        popupDiv.innerHTML += `${valueJSON.endGame.texts[3]}`;
    } else {
        popupDiv.innerHTML += `${valueJSON.endGame.texts[4]}`;
    }

    popupDiv.innerHTML += `${valueJSON.endGame.texts[5]}`

    const startOverButton = document.createElement(valueJSON.htmlElements.button);
    startOverButton.id = valueJSON.ids.startOverButton;
    startOverButton.innerHTML = valueJSON.startOverButton.text;
    startOverButton.classList.add(valueJSON.classNames.button);

    startOverButton.addEventListener(valueJSON.eventTypes.click, (e) => {
        e.preventDefault();
        resetTimer();
        containerDiv.innerHTML = valueJSON.emptyString;
        overLayDiv.remove();
        boardHeight = 0;
        boardLength = 0;
        numberOfFilledSquares = 0;
        numberOfElements = 0;
        globalArray = [];
        numArray = [];
        firstScreenLoad(containerDiv);
        boardLengthInput = undefined;
    });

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

    containerDiv = document.createElement(divString);
    containerDiv.classList.add(valueJSON.classNames.container);
    firstScreenLoad(containerDiv);
    document.body.appendChild(containerDiv);
});