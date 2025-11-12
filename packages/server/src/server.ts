import {
    createConnection,
    TextDocuments,
    ProposedFeatures,
    InitializeParams,
    TextDocumentSyncKind,
    InitializeResult,
} from 'vscode-languageserver/node';

import { TextDocument } from 'vscode-languageserver-textdocument';

// Create a connection for the server
const connection = createConnection(ProposedFeatures.all);

// Create a simple text document manager
const documents: TextDocuments<TextDocument> = new TextDocuments(TextDocument);

connection.onInitialize((params: InitializeParams) => {
    const result: InitializeResult = {
        capabilities: {
            textDocumentSync: TextDocumentSyncKind.Incremental,
            // Add your LSP capabilities here
            completionProvider: {
                resolveProvider: true
            },
            semanticTokensProvider: {
                legend: {
                    tokenTypes: ['class', 'function', 'variable', 'string', 'number', 'keyword', 'operator', 'comment'],
                    tokenModifiers: ['declaration', 'documentation']
                },
                full: true
            }
        }
    };
    return result;
});

// Listen for text document events
documents.onDidChangeContent(change => {
    // Handle document changes
});

// Make the text document manager listen on the connection
documents.listen(connection);

// Listen on the connection
connection.listen();

console.log('Kodiak language server is now running!');