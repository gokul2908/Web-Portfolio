// Catches a render error or a failed lazy import below it and shows `fallback` instead of taking down the page.
import { Component, type ReactNode } from 'react';

interface ErrorBoundaryProps {
	children: ReactNode;
	fallback: ReactNode;
	/** Called once when a child fails, e.g. to unmount it so the next open retries the import. */
	onError?: () => void;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, { failed: boolean }> {
	state = { failed: false };

	static getDerivedStateFromError() {
		return { failed: true };
	}

	componentDidCatch() {
		this.props.onError?.();
	}

	render() {
		return this.state.failed ? this.props.fallback : this.props.children;
	}
}
