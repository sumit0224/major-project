const express = require("express")
const axios = require("axios")
const cors = require("cors")

const app = express()

app.use(express.json())

app.use(cors({
    origin: "*"
}))

app.post("/chat", async (req, res) => {

    const { prompt } = req.body

    try {

        // Important Headers
        res.setHeader("Content-Type", "text/plain")
        res.setHeader("Transfer-Encoding", "chunked")

        const response = await axios({
            method: "post",
            url: "http://localhost:11434/api/generate",
            data: {
                model: "llama3",
                prompt: prompt,
                stream: true
            },
            responseType: "stream"
        })

        response.data.on("data", (chunk) => {

            const lines = chunk.toString().split("\n")

            for (let line of lines) {

                if (line.trim() !== "") {

                    const parsedData = JSON.parse(line)

                    // Send chunk to frontend
                    res.write(parsedData.response)

                }
            }

        })

        response.data.on("end", () => {
            res.end()
        })

    } catch (error) {

        console.log(error)

        res.status(500).json({
            message: "Error"
        })
    }
})

app.listen(3000, () => {
    console.log("Server Running")
})