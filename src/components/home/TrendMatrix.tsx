'use client';

import Link from 'next/link';

interface MatrixStock {
  symbol: string;
  name: string;
  h1: 'bull' | 'bear' | 'neutral';
  h4: 'bull' | 'bear' | 'neutral';
  d1: 'bull' | 'bear' | 'neutral';
}

interface TrendMatrixProps {
  stocks: MatrixStock[];
}

export default function TrendMatrix({ stocks }: TrendMatrixProps) {
  const getStatusNode = (status: string) => {
    switch (status) {
      case 'bull': return <div className="status-dot bull" title="صاعد"></div>;
      case 'bear': return <div className="status-dot bear" title="هابط"></div>;
      default: return <div className="status-dot neutral" title="حيادي"></div>;
    }
  };

  return (
    <div className="card matrix-card">
      <div className="card-header" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
        <h3 className="card-title" style={{ fontSize: 13 }}>مصفوفة الاتجاه الفني (Matrix)</h3>
      </div>
      <div className="card-body matrix-body" style={{ padding: 0 }}>
        <table className="matrix-table">
          <thead>
            <tr>
              <th align="right">السهم</th>
              <th>1س</th>
              <th>4س</th>
              <th>1ي</th>
            </tr>
          </thead>
          <tbody>
            {stocks.map((s) => (
              <tr key={s.symbol} className="matrix-row-hover">
                <td align="right">
                  <Link href={`/stock/${s.symbol}`} style={{ textDecoration: 'none' }}>
                    <div className="matrix-stock-info">
                      <span className="matrix-symbol">{s.symbol}</span>
                      <span className="matrix-name">{s.name}</span>
                    </div>
                  </Link>
                </td>
                <td>{getStatusNode(s.h1)}</td>
                <td>{getStatusNode(s.h4)}</td>
                <td>{getStatusNode(s.d1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
