// client/src/extension.ts - Updated version
import * as path from 'path';
import { workspace, ExtensionContext, window, StatusBarAlignment, StatusBarItem } from 'vscode';
import {
    LanguageClient,
    LanguageClientOptions,
    ServerOptions,
    TransportKind,
    State
} from 'vscode-languageclient/node';

let client: LanguageClient;
let statusBarItem: StatusBarItem;

export function activate(context: ExtensionContext) {
    // Create status bar item
    statusBarItem = window.createStatusBarItem(StatusBarAlignment.Right, 100);
    statusBarItem.text = "Kodiak";
    statusBarItem.show();

    // The server is implemented in node
    const serverModule = context.asAbsolutePath(
        path.join('..', 'server', 'out', 'server.js')
    );

    // Debug options for the server
    const debugOptions = { execArgv: ['--nolazy', '--inspect=6009'] };

    // Server options
    const serverOptions: ServerOptions = {
        run: {
            module: serverModule,
            transport: TransportKind.ipc
        },
        debug: {
            module: serverModule,
            transport: TransportKind.ipc,
            options: debugOptions
        }
    };

    // Client options
    const clientOptions: LanguageClientOptions = {
        documentSelector: [{ language: 'kodiak' }],
        synchronize: {
            fileEvents: workspace.createFileSystemWatcher('**/*.kodiak')
        }
    };

    // Create the language client
    client = new LanguageClient(
        'kodiakLanguageServer',
        'Kodiak Language Server',
        serverOptions,
        clientOptions
    );

    // Handle client state changes
    client.onDidChangeState((event) => {
        switch (event.newState) {
            case State.Running:
                statusBarItem.text = "Kodiak $(check)";
                break;
            case State.Starting:
                statusBarItem.text = "Kodiak $(sync~spin)";
                break;
            case State.Stopped:
                statusBarItem.text = "Kodiak $(error)";
                break;
        }
    });

    // Start the client with error handling
    client.start().catch(error => {
        window.showErrorMessage(`Kodiak Language Server failed to start: ${error.message}`);
        statusBarItem.text = "Kodiak $(error)";
        console.error('Failed to start language server:', error);
    });
}

export function deactivate(): Thenable<void> | undefined {
    statusBarItem?.dispose();
    if (!client) {
        return undefined;
    }
    return client.stop();
}