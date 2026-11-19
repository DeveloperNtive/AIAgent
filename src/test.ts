import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const rl = createInterface({
    input: stdin,
    output: stdout
});

async function main() {
    while (true) {
        const input = await rl.question("Tú: ");

        if (input.toLowerCase() === "exit") {
            break;
        }

        console.log("Escribiste:", input);
    }

    rl.close();
}

main();