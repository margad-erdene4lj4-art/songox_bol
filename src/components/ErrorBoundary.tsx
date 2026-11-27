import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Тодорхойгүй алдаа гарлаа.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      let friendlyHint = 'Системд түр зуурын саатал гарлаа. Хуудсаа дахин ачаалж оролдоно уу.';
      if (this.state.errorMessage.includes('Quota exceeded')) {
        friendlyHint =
          'Өгөгдлийн сангийн өдрийн үнэгүй уншилт/бичилтийн хязгаар түр дүүрсэн байна. Маргааш дахин оролдоно уу.';
      } else if (this.state.errorMessage.includes('Missing or insufficient permissions')) {
        friendlyHint =
          'Хандах эрх хүрэлцэхгүй байна. Та өөрийн Google бүртгэлээр дахин нэвтэрч оролдоно уу.';
      }

      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Уучлаарай, алдаа гарлаа
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {friendlyHint}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="px-4 py-2 text-sm font-semibold text-white bg-indigo-700 rounded-lg hover:bg-indigo-800 transition-colors cursor-pointer"
              >
                Дахин оролдох
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Хуудас шинэчлэх
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
