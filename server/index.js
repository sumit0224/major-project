const express = require("express")
const axios = require("axios")
const cors = require("cors")

const app = express()

app.use(express.json())
app.use(cors({
    origin: "*"
}))

let activeModel = "llama3"
let modelAutodetected = false

// Helper to auto-detect available Ollama models
async function detectModel() {
    try {
        const response = await axios.get("http://localhost:11434/api/tags")
        if (response.data && response.data.models && response.data.models.length > 0) {
            const modelsFull = response.data.models.map(m => m.name)
            const modelsBase = modelsFull.map(name => name.split(":")[0])
            
            console.log("Detected Ollama models:", modelsFull)
            
            // Prefer llama3 if installed, otherwise pick first available model
            if (modelsBase.includes("llama3") || modelsFull.includes("llama3")) {
                activeModel = "llama3"
            } else {
                activeModel = modelsFull[0]
            }
            console.log(`Auto-selected model: "${activeModel}"`)
            modelAutodetected = true
        }
    } catch (error) {
        console.log("Could not query Ollama api/tags (Ollama might be offline). Defaulting to 'llama3'.")
    }
}

app.get("/models", async (req, res) => {
    try {
        const response = await axios.get("http://localhost:11434/api/tags")
        if (response.data && response.data.models) {
            const models = response.data.models.map(m => m.name)
            res.json({ models })
        } else {
            res.json({ models: [activeModel] })
        }
    } catch (e) {
        res.json({ models: [activeModel] })
    }
})

app.post("/chat", async (req, res) => {
    const { prompt, model } = req.body
    const chosenModel = model || activeModel

    // Detect model once on demand if not done yet
    if (!modelAutodetected) {
        await detectModel()
    }

    try {
        // Set chunked streaming headers
        res.setHeader("Content-Type", "text/plain")
        res.setHeader("Transfer-Encoding", "chunked")

        const response = await axios({
            method: "post",
            url: "http://localhost:11434/api/generate",
            data: {
                model: chosenModel,
                prompt: prompt,
                stream: true
            },
            responseType: "stream"
        })

        // Stream buffer variables to handle fragmented TCP chunks safely
        let streamBuffer = ""

        response.data.on("data", (chunk) => {
            try {
                streamBuffer += chunk.toString()
                const lines = streamBuffer.split("\n")
                
                // Save last incomplete line back into the buffer
                streamBuffer = lines.pop()

                for (let line of lines) {
                    if (line.trim() !== "") {
                        const parsedData = JSON.parse(line)
                        if (parsedData.response !== undefined) {
                            res.write(parsedData.response)
                        }
                    }
                }
            } catch (e) {
                console.error("Stream parse error:", e.message)
            }
        })

        response.data.on("end", () => {
            try {
                // Flush remaining buffer content
                if (streamBuffer.trim() !== "") {
                    const parsedData = JSON.parse(streamBuffer)
                    if (parsedData.response !== undefined) {
                        res.write(parsedData.response)
                    }
                }
            } catch (e) {
                // Silence final parse error if empty/partial
            }
            res.end()
        })

        // Handle stream source error (e.g. backend disconnects midway)
        response.data.on("error", (err) => {
            console.error("Stream error event:", err)
            if (!res.writableEnded) {
                res.write("\n\n**Error:** Streaming interrupted due to connection loss.")
                res.end()
            }
        })

    } catch (error) {
        console.error("Ollama connection error:", error.message)
        
        if (!res.headersSent) {
            res.status(500).json({
                message: "Error connecting to Ollama backend."
            })
        } else {
            res.write("\n\n**Error:** Lost connection to the Ollama backend service.")
            res.end()
        }
    }
})

app.listen(3000, async () => {
    console.log("Server Running on port 3000")
    await detectModel()
})