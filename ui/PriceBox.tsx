import { useConfigurator } from '../core/store';

interface Props {
  loading: boolean;
  error: string | null;
}

// Shows the price breakdown that came from the pricing service.
// It only displays data. It never calculates anything.
export default function PriceBox({ loading, error }: Props) {
  const quote = useConfigurator((s) => s.quote);

  return (
    <div className={loading ? 'price loading' : 'price'}>
      <h3>Price</h3>

      {error && <p className="error">{error}</p>}

      {quote && (
        <>
          <ul>
            {quote.lines.map((line, i) => (
              <li key={i}>
                <span>{line.label}</span>
                <span>{line.amount.toFixed(2)}</span>
              </li>
            ))}
          </ul>

          <div className="total">
            <span>Total</span>
            <strong>
              {quote.total.toFixed(2)} {quote.currency}
            </strong>
          </div>
        </>
      )}
    </div>
  );
}