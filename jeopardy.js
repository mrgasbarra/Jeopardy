//Empty array to store catergory values.
let categories = [];

//Number of Catergories on the board.
const NUM_CATEGORIES = 5;

//Number of Questions Per Category.
const NUM_QUESTIONS_PER_CAT = 5;

async function getCategoryIds() {
    //Call the API to get many catergories.
    let res = await axios.get(`https://rithm-jeopardy.herokuapp.com/api/categories?count=100`);

    //Shuffle the categories to make random selection.
    const shuffledCats = _.shuffle(res.data);

    //Take the first 5 catergories after shuffling.
    const fiveCats = shuffledCats.slice(0,NUM_CATEGORIES);

    //Extract only the ids from the selected categories object
    const fiveCatIDs = fiveCats.map(categories => categories.id);

    //Return the array of ids.
    return fiveCatIDs;
}

async function getCategory(catId) {
    //Call API to the cagetory endpoint with that Id
    let res = await axios.get(`https://rithm-jeopardy.herokuapp.com/api/category?id=${catId}`);

    //Extract title from the selected object.
    const catTitle = res.data.title;

    //Extact clues from the selected object.
    const catClues = res.data.clues;

    //Convert each clue into required format for the app.
    const clueData = catClues.map(clue => ({
        question: clue.question,
        answer: clue.answer,
        showing: null

    }));

    //Return catergory data in the required structure. 
    return { title: catTitle, clues: clueData };
}

async function fillTable() {

    //Select the header row inside the table.
    let newHeader = document.querySelector('thead tr');

    //Select the table body where clue cells will go.
    let newBody = document.querySelector("tbody");

    //Clear the header row inside the table.
    newHeader.innerHTML = "";

    //Clear the table body inside where clue cells will go.
    newBody.innerHTML = "";

    //Loop through the categories and create header cells.
    for(let i = 0; i < categories.length; i++) {
        let catTitle = document.createElement("th");

        //Set header text to the catergory title.
        catTitle.innerHTML = categories[i].title;

        //Add header cell to header row.
        newHeader.appendChild(catTitle);
       
    }
    
    //Loop to create rows for each question.
    for(let i = 0; i < NUM_QUESTIONS_PER_CAT; i++) {

        //Create a new row. 
        let newRow = document.createElement("tr");

        //Loop through categories to create one cell per category.
        for(let i = 0; i < NUM_CATEGORIES; i++) {

            //Create a new table cell.
            let newCat = document.createElement("td")
            
            //Set initial display to "?"
            newCat.innerHTML = "?";

            //Add cell to the row.
            newRow.appendChild(newCat);
        }

        //Add row to table body
        newBody.appendChild(newRow);
    }
}

function handleClick(evt) {
    //Stop if clicked is not a clue cell.
    if(evt.target.tagName !== "TD") return;

    //Get the clicked clue cell.
    const cell = evt.target;
    
    //Get column index of clicked cell.
    let columnIndex = cell.cellIndex;

    //Get row element
    const cellRow = cell.parentElement;

    //Get row index of clicked cell.
    const rowIndex = cellRow.rowIndex;

    //Get clue object from categories array.
    const clue = categories[columnIndex].clues[rowIndex - 1];

    //If clue has not been show yet, show the question.
    if(clue.showing === null) {

        //Put the question text inside the cell.
        cell.innerHTML = clue.question;

        //Update t he state to show question is now visable.
        clue.showing = "question";
    }
    //If queston as been shown, show the answer
    else if(clue.showing === "question") {

        //Replace question with the answer.
        cell.innerHTML = clue.answer;

        //Update state to show answer is now visable. 
        clue.showing= "answer";
    }

}

function showLoadingView() {

//Select loading spinner.
const spinner = document.querySelector("#spinner");

//Show spinner
spinner.style.display = "block";

//Select play button
const button = document.querySelector("#play-button");

//Change Text to read loading.
button.innerHTML = "LOADING..."

//Select table
const table = document.querySelector("#jeopardy");

//Hide table
table.style.display = "none";
}

/** Remove the loading spinner and update the button used to fetch data. */

function hideLoadingView() {

    //Select spinner
    const spinner = document.querySelector("#spinner");

    //Hide Spinner
    spinner.style.display = "none";

    //Select table
    const table = document.querySelector("#jeopardy");

    //Show table again
    table.style.display ="table";

    //Select button
    const button = document.querySelector("#play-button");

    //Change button text to restart
    button.innerText = "RESTART";
}

async function setupAndStart() {

    //Show loading spinner while data is being fetched.
    showLoadingView();

    //Resets the categories array bwfore loading new data.
    categories = [];

    //Get random category ids from the API
    const ids = await getCategoryIds();

    //Loop through ids and extract full category data.
    for(let i = 0; i < ids.length; i++){

        //Get category object using the id
        const category = await getCategory(ids[i]);

        //Add category object to the categories array.
        categories.push(category);
    }

    //Build the board game table with new categories.
    fillTable();

    //Hide loading spinner after table is built. 
    hideLoadingView();
}

/** On click of start / restart button, set up game. */

//Select the button to start the game.
const playButton = document.querySelector("#play-button");

//When play button is clicked, start a new game
playButton.addEventListener("click", function() {

    //Call function to set up and start game.
    setupAndStart();
})

//Select the game board.
const clueClicker = document.querySelector("#jeopardy");

//When the voard is clicked, run the handleClick function
clueClicker.addEventListener("click", handleClick);