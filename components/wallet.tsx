"use client";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { useState } from "react";
export function Wallet() {
  const { address, chainId, isConnected } = useAccount();
  const { connectAsync, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChainAsync } = useSwitchChain();
  const [error, setError] = useState("");
  const [walletId, setWalletId] = useState("");
  const browserWallets = connectors.filter(({ id }) => id !== "injected");
  const chooseWallet = !isConnected && browserWallets.length > 1;
  const connector = chooseWallet
    ? browserWallets.find(({ id }) => id === walletId)
    : (browserWallets[0] ?? connectors[0]);
  return (
    <div className="wallet">
      {chooseWallet && (
        <select
          aria-label="Browser wallet"
          value={walletId}
          onChange={(event) => setWalletId(event.target.value)}
          disabled={isPending}
        >
          <option value="" disabled>
            Choose a wallet
          </option>
          {browserWallets.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      )}
      <button
        className="button small"
        disabled={isPending || (chooseWallet && !connector)}
        onClick={async () => {
          setError("");
          try {
            if (isConnected && chainId !== 11155111)
              await switchChainAsync({ chainId: 11155111 });
            else if (isConnected) disconnect();
            else {
              if (!connector)
                throw new Error(
                  "Install a browser wallet to register products.",
                );
              await connectAsync({ connector });
            }
          } catch (e) {
            setError(
              e instanceof Error
                ? e.message.split("\n")[0]
                : "Wallet connection declined",
            );
          }
        }}
      >
        {isConnected
          ? chainId !== 11155111
            ? "Switch to Sepolia"
            : `${address?.slice(0, 6)}…${address?.slice(-4)} · Disconnect`
          : isPending
            ? "Connecting…"
            : "Connect wallet"}
      </button>
      {isConnected && chainId !== 11155111 && (
        <button className="button small secondary" onClick={() => disconnect()}>
          Disconnect
        </button>
      )}
      {error && (
        <p className="error" role="status">
          {error}
        </p>
      )}
    </div>
  );
}
