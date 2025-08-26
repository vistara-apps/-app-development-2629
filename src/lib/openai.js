import OpenAI from 'openai'

// Initialize OpenAI client with OpenRouter
const openai = new OpenAI({
  apiKey: process.env.VITE_OPENROUTER_API_KEY || 'demo-key',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
})

export const analyzePhysicsPaper = async (paperText, paperTitle) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        {
          role: 'system',
          content: `You are an expert physics researcher and simulation specialist. Your task is to analyze physics research papers and extract key information for replication purposes. 

          Please analyze the provided paper and return a JSON object with the following structure:
          {
            "methodology": "Detailed description of the experimental or theoretical methodology",
            "parameters": ["list", "of", "key", "parameters", "and", "values"],
            "results": "Summary of key findings and results",
            "hypotheses": ["main", "hypotheses", "tested"],
            "materials": ["materials", "or", "systems", "studied"],
            "simulationApproach": "Recommended approach for simulation replication",
            "complexity": "low|medium|high"
          }`
        },
        {
          role: 'user',
          content: `Please analyze this physics paper titled "${paperTitle}":\n\n${paperText.substring(0, 4000)}...`
        }
      ],
      temperature: 0.3,
    })

    const content = response.choices[0].message.content
    try {
      return JSON.parse(content)
    } catch {
      // Fallback if JSON parsing fails
      return {
        methodology: "Analysis in progress...",
        parameters: ["Temperature", "Pressure", "Material properties"],
        results: "Pending detailed analysis",
        hypotheses: ["Primary hypothesis under investigation"],
        materials: ["Sample materials"],
        simulationApproach: "Computational modeling approach",
        complexity: "medium"
      }
    }
  } catch (error) {
    console.error('Error analyzing paper:', error)
    throw error
  }
}

export const generateSimulationCode = async (analysis, paperTitle) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        {
          role: 'system',
          content: `You are an expert in computational physics and simulation. Generate Python simulation code based on the paper analysis provided. The code should:
          1. Use standard scientific libraries (numpy, scipy, matplotlib)
          2. Include clear comments explaining each step
          3. Be executable and well-structured
          4. Include visualization of results
          5. Handle potential errors gracefully
          
          Return only the Python code, properly formatted.`
        },
        {
          role: 'user',
          content: `Generate simulation code for the paper "${paperTitle}" based on this analysis:
          
          Methodology: ${analysis.methodology}
          Parameters: ${analysis.parameters?.join(', ')}
          Simulation Approach: ${analysis.simulationApproach}
          Complexity: ${analysis.complexity}`
        }
      ],
      temperature: 0.2,
    })

    return response.choices[0].message.content
  } catch (error) {
    console.error('Error generating simulation code:', error)
    throw error
  }
}

export const generateComparisonReport = async (originalResults, simulationResults, paperTitle) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        {
          role: 'system',
          content: `You are a research analyst specializing in scientific validation. Generate a comprehensive comparison report between original paper results and simulation outcomes. Include:
          1. Executive summary of replication success
          2. Detailed comparison of key metrics
          3. Analysis of discrepancies if any
          4. Confidence assessment
          5. Recommendations for further investigation
          
          Format as a structured report with clear sections.`
        },
        {
          role: 'user',
          content: `Generate a comparison report for "${paperTitle}":
          
          Original Results: ${originalResults}
          Simulation Results: ${simulationResults}
          
          Please provide a thorough analysis of the replication quality and scientific validity.`
        }
      ],
      temperature: 0.3,
    })

    return response.choices[0].message.content
  } catch (error) {
    console.error('Error generating comparison report:', error)
    throw error
  }
}