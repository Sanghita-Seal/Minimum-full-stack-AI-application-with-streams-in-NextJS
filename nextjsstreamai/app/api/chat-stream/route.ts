import OpenAI from "openai";

const openai =  new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

export async function POST(request){
    try {
         const {message} = await request.json();

        const stream = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "user", content: message }
            ],
            stream: true,
        });

        const encoder = new TextEncoder();

        const readable = new ReadableStream({
            async start(controller) {
                for await(const chunk of stream){
                    const content = chunk.choices[0].delta?.content || ""
                    if(content){
                        controller.enqueue(encoder.encode(`data: ${
                            JSON.stringify({ 
                                content 
                            })}\n\n`));

                            // without this \n\n it will throw error
                            //two \n denotes that the server side data is ended
                    }
                }
                controller.close();

            }
        })

        return new Response(readable,{
            headers:{
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive'
            }
        })
    } catch (error) {
         return Response.json({
            error: "Failed to process request"
        },
        { status: 500 })
    }
}