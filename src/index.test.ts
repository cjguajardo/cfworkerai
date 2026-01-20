import { describe, it, expect, vi } from 'vitest';

// Mock env before importing provider
vi.stubEnv('CF_BASE_URL', 'https://mock.url');
vi.stubEnv('CF_TOKEN', 'mock-token');

import { cfworkerai } from './cfworkerai-provider';
import { generateText, GenerateTextResult, streamText, StreamTextResult } from 'ai';

// Mock fetch globally
// const mockFetch = vi.fn();
// global.fetch = mockFetch;

describe( 'generateText', () => {
  const model = '@cf/meta/llama-2-7b-chat-fp16'

  it( 'should generate text', async () => {
    // Mock the specific fetch call inside generateText
    // We cannot easily use global.fetch mock if the library implementation uses a local fetch or similar.
    // However, the provider uses options.fetch or global fetch.

    // The previous error "response.text is not a function" suggests that the response object returned by mockFetch
    // didn't match the expected Response interface completely.

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({
        choices: [{
          message: { role: 'assistant', content: 'Hello!' },
          finish_reason: 'stop',
          index: 0
        }],
        usage: { prompt_tokens: 10, completion_tokens: 5 },
        object: 'chat.completion',
      }),
      text: async () => JSON.stringify({
        choices: [{
          message: { role: 'assistant', content: 'Hello!' },
          finish_reason: 'stop',
          index: 0
        }],
        usage: { prompt_tokens: 10, completion_tokens: 5 },
        object: 'chat.completion',
      }),
    });

    const response = await generateText( {
      model: cfworkerai( model ),
      "messages": [
        {
          "role": "user",
          "content": "Hi"
        }
      ],
    } );

    expect( response ).toBeInstanceOf( GenerateTextResult )
    expect(response.text).toBe('Hello!');
  } );

  it( 'should generate text from prompt', async () => {
     global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({
        choices: [{
          message: { role: 'assistant', content: 'Hello!' },
          finish_reason: 'stop',
          index: 0
        }],
        usage: { prompt_tokens: 10, completion_tokens: 5 },
        object: 'chat.completion',
      }),
      text: async () => JSON.stringify({
        choices: [{
          message: { role: 'assistant', content: 'Hello!' },
          finish_reason: 'stop',
          index: 0
        }],
        usage: { prompt_tokens: 10, completion_tokens: 5 },
        object: 'chat.completion',
      }),
    });

    const response = await generateText( {
      model: cfworkerai( model ),
      "prompt": "Hi"
    } );

    expect( response ).toBeInstanceOf( GenerateTextResult )
  } )

  it( 'Should generate a stream response', async () => {
    // Mock streaming response
    const stream = new ReadableStream({
        start(controller) {
            const chunk1 = new TextEncoder().encode('data: ' + JSON.stringify({
                choices: [{ delta: { content: 'Hello' }, index: 0 }],
                usage: null,
                object: 'chat.completion.chunk'
            }) + '\n\n');
            controller.enqueue(chunk1);

            const chunk2 = new TextEncoder().encode('data: [DONE]\n\n');
            controller.enqueue(chunk2);
            controller.close();
        }
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      body: stream,
    });

    const result = await streamText( {
      model: cfworkerai( '@cf/meta/llama-2-7b-chat-fp16' ),
      messages: [
        {
          role: 'user',
          content: 'Write a vegetarian lasagna recipe for 4 people.'
        }
      ]
    } );

    expect( result ).toBeInstanceOf( StreamTextResult )
    // We can consume the stream to verify it works
    let text = '';
    for await (const part of result.textStream) {
        text += part;
    }
    expect(text).toBe('Hello');
  } )
} )

describe( 'generateText from image', () => {
  const model = '@cf/llava-hf/llava-1.5-7b-hf'

  it( 'should generate text from image', async () => {
    // We need to support two fetches: one for image (if we kept the test logic) and one for API
    // But verify the test logic:
    // const image = await fetch(...).then(...)
    // This calls fetch directly.

    global.fetch = vi.fn().mockImplementation((url: string | URL | Request) => {
       const urlString = url.toString();
       if (urlString.includes('pixabay')) {
           return Promise.resolve({
             ok: true,
             blob: async () => new Blob([''], { type: 'image/jpeg' }),
             arrayBuffer: async () => new ArrayBuffer(0)
           });
       }
       return Promise.resolve({
          ok: true,
          status: 200,
          headers: new Headers(),
          json: async () => ({
            result: { description: 'A tree' },
            success: true,
            errors: [],
            messages: []
          }),
          text: async () => JSON.stringify({
            result: { description: 'A tree' },
            success: true,
            errors: [],
            messages: []
          }),
       });
    });

    const image = await fetch( 'https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885__480.jpg' )
      .then( response => response.blob() )

    const response = await generateText( {
      model: cfworkerai( model, { use_rest: true } ),
      messages: [
        {
          role: 'user',
          content: [
            { type: "text", text: 'Describe the image' },
            { type: "image", image: await image.arrayBuffer() }
          ]
        }
      ]
    } )

    expect( response ).toBeInstanceOf( GenerateTextResult )
    expect(response.text).toBe('A tree');
  } )
} )
