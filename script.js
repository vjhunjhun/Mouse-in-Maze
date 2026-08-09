let body = document.querySelector("body");

let cont = document.querySelector("#container");

let size = 0;

// NEW: variables for random cheese position
let cheeseRow;
let cheeseCol;


function getSize(){

    let h3 = document.createElement("h3");

    let inp = document.createElement("input");

    inp.classList.add("bold-placeholder");

    inp.style.backgroundColor="#6B728E";

    inp.style.border="0";

    inp.placeholder="enter here";

    inp.style.color="#000";

    inp.style.marginLeft="1rem";

    inp.style.borderRadius="0.5rem";

    h3.innerText="enter size of maze";

    h3.style.letterSpacing="1px";

    body.appendChild(h3);

    body.appendChild(inp);

    return new Promise((resolve, reject) => {

        inp.addEventListener("keydown",(e)=>{

            if(e.key==="Enter"){

                size=Number(inp.value);

                h3.remove();

                inp.remove();

                resolve();

            }

        });

    });

}


function shuffleArray(array) {

    for (let i = array.length - 1; i > 0; i--) {

        let j = Math.floor(Math.random() * (i + 1));

        let temp = array[i];

        array[i]=array[j];

        array[j]=temp;

    }

    return;

}


function generateMaze(maze,i,j,dir){

    if(i<0 || j<0 || i>=size || j>=size){

        return false;

    }

    if(maze[i][j]==1){

        return false;

    }

    // CHANGED:
    // Destination is now the random cheese position
    if(i==cheeseRow && j==cheeseCol){

        maze[i][j]=1;

        return true;

    }

    let cpy=[];

    shuffleArray(dir);

    for(let k=0;k<4;k++){

        cpy[k]=[];

        cpy[k][0]=dir[k][0];

        cpy[k][1]=dir[k][1];

    }

    maze[i][j]=1;

    for(let k=0;k<cpy.length;k++){

        let x = j+cpy[k][1];

        let y = i+cpy[k][0];

        if(generateMaze(maze, y, x, dir)){

            return true;

        }

    }

    maze[i][j]=0;

    return false;

}


async function move(i,j) {

    let itm = document.querySelector(`.row-${i}`);

    itm = itm.querySelector(`.col-${j}`);

    itm.classList.add("rat");

    await new Promise((resolve, reject) => {

        setTimeout(()=>{

            itm.classList.remove("rat");

            resolve();

        },400)

    })

}


function solve(maze){

    let playBtn = document.createElement("button");

    playBtn.style.margin="1rem 0 0 1rem";

    playBtn.style.backgroundColor="#6B728E";

    playBtn.style.boxShadow="2px 2px 1px black";

    playBtn.innerText="Click to Visualize";

    playBtn.style.border="0";

    playBtn.style.borderRadius="2rem";

    let head = document.querySelector("#heading");

    head.insertAdjacentElement("afterend",playBtn);

    playBtn.addEventListener("click",async()=>{

        playBtn.style.boxShadow="1px 1px 1px black";

        playBtn.remove();

        solveMaze(0,0,maze);

    });

}


function solveMaze(i,j,maze) {

    return new Promise(async (resolve, reject) => {

        function isSafe(r, c){

            if(0>r||0>c||r>=size || c>=size){

                return false;

            }

            let sel = document.querySelector(`.row-${r}`);

            sel = sel.querySelector(`.col-${c}`);

            if(sel.classList.contains("block")||sel.classList.contains("visited")){

                return false;

            }

            return true;

        }


        async function helper(row,col) {

            if(0>row||0>col||row>=size || col>=size){

                return false;

            }

            let sel = document.querySelector(`.row-${row}`);

            sel = sel.querySelector(`.col-${col}`);


            // CHANGED:
            // Check random cheese position instead of bottom-right
            if(row==cheeseRow && col==cheeseCol){

                sel.classList.remove("cheese");

                sel.classList.add("rat");

                sel.classList.add("visited");

                return true;

            }

            else{

                // right move

                if(isSafe(row,col+1)){

                    sel.classList.add("visited");

                    await move(row,col+1);

                    if(await helper(row, col+1)){

                        return true;

                    }

                    sel.classList.remove("visited");

                    console.log("being executed");

                    await move(row,col);

                }


                // down move

                if(isSafe(row+1,col)){

                    sel.classList.add("visited");

                    await move(row+1,col);

                    if(await helper(row+1, col)){

                        return true;

                    }

                    sel.classList.remove("visited");

                    console.log("being executed");

                    await move(row,col);

                }


                // up move

                if(isSafe(row-1,col)){

                    sel.classList.add("visited");

                    await move(row-1,col);

                    if(await helper(row-1, col)){

                        return true;

                    }

                    sel.classList.remove("visited");

                    await move(row,col);

                    console.log("being executed");

                }


                // left move

                if(isSafe(row,col-1)){

                    sel.classList.add("visited");

                    await move(row,col-1);

                    if(await helper(row, col-1)){

                        return true;

                    }

                    sel.classList.remove("visited");

                    await move(row,col);

                    console.log("being executed");

                }

            }

            return false;

        }


        document.querySelector(".row-0")
            .querySelector(".col-0")
            .classList.remove("rat");


        if(await helper(i,j)){

            let head = document.querySelector("h1");

            head.innerText="Say Cheeseee!";

            let scroll = document.querySelector(".scroll");

            scroll.style.setProperty('animation', 'none', 'important');

            let hs = document.querySelectorAll("h1");

            console.log(hs);

            for(h of Array.from(hs).slice(1)){

                console.log(h);

                h.remove();

            }

        }

    });

}


async function gamePlay() {

    await getSize();


    cont.style.margin=`${16/size}vh auto`;

    cont.style.height=`${size*4}rem`;

    cont.style.width=`${size*4}rem`;


    let directions = [

        [0,1],    // right

        [1,0],    // down

        [0,-1],   // left

        [-1,0]    // up

    ];


    // NEW:
    // Generate a random cheese position
    cheeseRow = Math.floor(Math.random() * size);

    cheeseCol = Math.floor(Math.random() * size);


    // Make sure cheese is NOT at starting position
    while(cheeseRow === 0 && cheeseCol === 0){

        cheeseRow = Math.floor(Math.random() * size);

        cheeseCol = Math.floor(Math.random() * size);

    }


    console.log("Cheese position:", cheeseRow, cheeseCol);


    let maze = [];


    for(let row=0;row<size;row++){

        maze[row]=[];

        for(let col=0;col<size;col++){

            maze[row][col]=0;

        }

    }


    console.log(maze);


    // CHANGED:
    // generateMaze now creates a path to the random cheese
    generateMaze(maze,0,0,directions);


    console.log(maze);


    cont.style.gridTemplateRows=`repeat(${size},1fr)`;


    for(let i = 0;i<size;i++){

        let outDiv = document.createElement("div");

        outDiv.classList.add(`row-${i}`);

        outDiv.style.display="grid";

        outDiv.style.gridTemplateColumns=`repeat(${size},1fr)`;


        for(let j=0;j<size;j++){

            let inDiv = document.createElement("div");

            inDiv.classList.add("colDiv");

            inDiv.classList.add(`col-${j}`);


            if(maze[i][j]==1){

                inDiv.classList.add("path");

            }

            else{

                if(Math.random()<0.5){

                    maze[i][j]=1;

                    inDiv.classList.add("path");

                }

                else{

                    inDiv.classList.add("block");

                }

            }


            outDiv.appendChild(inDiv);

        }


        cont.appendChild(outDiv);

    }


    // CHANGED:
    // Put cheese at random position
    let lastDiv = document.querySelector(`.row-${cheeseRow}`);

    let lastItm = lastDiv.querySelector(`.col-${cheeseCol}`);

    lastItm.classList.add("cheese");


    // Rat remains at starting position (0,0)
    lastDiv = document.querySelector(".row-0");

    lastItm = lastDiv.querySelector(".col-0");

    lastItm.classList.add("rat");


    solve(maze);

}


gamePlay();
