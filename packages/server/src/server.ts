import {
    createConnection,
    TextDocuments,
    ProposedFeatures,
    InitializeParams,
    CompletionItem,
    TextDocumentPositionParams,
    TextDocumentSyncKind,
    InitializeResult,
    SemanticTokensParams,
    SemanticTokensBuilder,
    SemanticTokens
} from 'vscode-languageserver/node';

import { TextDocument } from 'vscode-languageserver-textdocument';

// Create a connection for the server
const connection = createConnection(ProposedFeatures.all);

// Create a simple text document manager
const documents: TextDocuments<TextDocument> = new TextDocuments(TextDocument);

connection.onInitialize((params: InitializeParams) => {
    console.log('Kodiak Language Server initializing...');

    const result: InitializeResult = {
        capabilities: {
            textDocumentSync: TextDocumentSyncKind.Incremental,
            completionProvider: {
                resolveProvider: true
            },
            semanticTokensProvider: {
                legend: {
                    tokenTypes: ['class', 'function', 'variable', 'string', 'number', 'keyword', 'operator', 'comment'],
                    tokenModifiers: ['declaration', 'documentation']
                },
                full: true,
                range: false
            }
        }
    };

    console.log('Kodiak Language Server initialized successfully');
    return result;
});

// This handler provides the initial list of the completion items.
connection.onCompletion((_textDocumentPosition: TextDocumentPositionParams): CompletionItem[] => {
    // For now, return an empty list
    return [];
});

// This handler resolves additional information for the item selected in the completion list.
connection.onCompletionResolve((item: CompletionItem): CompletionItem => {
    return item;
});

// Semantic tokens handler
connection.languages.semanticTokens.on((params: SemanticTokensParams) => {
    const builder = new SemanticTokensBuilder();
    const document = documents.get(params.textDocument.uri);

    if (!document) {
        return { data: [] };
    }

    // Simple semantic token analysis
    const text = document.getText();
    const lines = text.split('\n');

    lines.forEach((line, lineIndex) => {
        // Match keywords
        const keywords = ['fun', 'type', 'class', 'struct', 'trait', 'enum', 'val', 'var', 'if', 'else', 'while', 'for', 'return'];

        keywords.forEach(keyword => {
            let index = 0;
            while ((index = line.indexOf(keyword, index)) !== -1) {
                // Check if it's a whole word
                const before = index === 0 ? ' ' : line[index - 1];
                const after = index + keyword.length >= line.length ? ' ' : line[index + keyword.length];
                const word = /[a-zA-Z~!$%^&*\-+|<>/?][0-9a-zA-Z~!$%^&*\-+|'"<>/?]*/
                if (!word.test(before) && !word.test(after)) {
                    builder.push(lineIndex, index, keyword.length, 5, 0); // 5 = keyword token type
                }
                index += keyword.length;
            }
        });
    });

    return builder.build();
});

// Make the text document manager listen on the connection
documents.listen(connection);

// Listen on the connection
connection.listen();

console.log('Kodiak Language Server is now running and ready!');