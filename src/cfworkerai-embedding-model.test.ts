import { describe, it, expect, vi } from 'vitest';

// Mock env
vi.stubEnv('CF_BASE_URL', 'https://mock.url');
vi.stubEnv('CF_TOKEN', 'mock-token');

import { createCFWorkerAI } from './cfworkerai-provider';

const dummyEmbeddings = [
  [0.1, 0.2, 0.3, 0.4, 0.5],
  [0.6, 0.7, 0.8, 0.9, 1.0],
];
const testValues = ['sunny day at the beach', 'rainy day in the city'];

const provider = createCFWorkerAI( { apiKey: 'test-api-key' } );
const model = provider.embedding( 'cfworkerai-embed' );

describe( 'doEmbed', () => {
  // Replace JsonTestServer with explicit fetch mocks

  function mockResponse( {
    embeddings = dummyEmbeddings,
    usage = { prompt_tokens: 8, total_tokens: 8 },
    headers = {}
  }: {
    embeddings?: number[][];
    usage?: { prompt_tokens: number; total_tokens: number };
    headers?: Record<string, string>;
  } = {} ) {
      const responseBody = {
      id: 'b322cfc2b9d34e2f8e14fc99874faee5',
      object: 'list',
      data: embeddings.map( ( embedding, i ) => ( {
        object: 'embedding',
        embedding,
        index: i,
      } ) ),
      model: 'cfworkerai-embed',
      usage,
    };

    global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        headers: new Headers({
            'content-type': 'application/json',
            'content-length': JSON.stringify(responseBody).length.toString(),
            ...headers
        }),
        json: async () => responseBody,
        text: async () => JSON.stringify(responseBody)
    });
  }

  it( 'should extract embedding', async () => {
    mockResponse();

    const { embeddings } = await model.doEmbed( { values: testValues } );

    expect( embeddings ).toStrictEqual( dummyEmbeddings );
  } );

  it( 'should extract usage', async () => {
    mockResponse( {
      usage: { prompt_tokens: 20, total_tokens: 20 },
    } );

    const { usage } = await model.doEmbed( { values: testValues } );

    expect( usage ).toStrictEqual( { tokens: 20 } );
  } );

  it( 'should expose the raw response headers', async () => {
    mockResponse({
        headers: {
            'test-header': 'test-value',
        }
    });

    const { rawResponse } = await model.doEmbed( { values: testValues } );
    expect( rawResponse?.headers ).toStrictEqual( {
      // default headers:
      'content-length': expect.any(String),
      'content-type': 'application/json',

      // custom header
      'test-header': 'test-value',
    } );
  } );

  it( 'should pass the model and the values', async () => {
    mockResponse();

    await model.doEmbed( { values: testValues } );

    const callArgs = (global.fetch as any).mock.calls[0];
    const url = callArgs[0];
    const options = callArgs[1];

    expect(url).toBe('https://mock.url/v1/embeddings');
    expect(JSON.parse(options.body)).toStrictEqual( {
      model: 'cfworkerai-embed',
      input: testValues,
      encoding_format: 'float',
    } );
  } );

  it( 'should pass headers', async () => {
    mockResponse();

    const provider = createCFWorkerAI( {
      apiKey: 'test-api-key',
      headers: {
        'Custom-Provider-Header': 'provider-header-value',
      },
    } );

    await provider.embedding( 'cfworkerai-embed' ).doEmbed( {
      values: testValues,
      headers: {
        'Custom-Request-Header': 'request-header-value',
      },
    } );

    const callArgs = (global.fetch as any).mock.calls[0];
    const options = callArgs[1];
    const headers = options.headers;

    expect( headers ).toMatchObject( {
      Authorization: 'Bearer test-api-key',
      'Custom-Provider-Header': 'provider-header-value',
      'Custom-Request-Header': 'request-header-value',
    } );
  } );
} );
