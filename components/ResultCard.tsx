interface Props {
  result: {
    match: boolean
    confidence: number
  }
}

export default function ResultCard({ result }: Props) {
  return (
    <div
      className={`p-6 rounded-xl shadow text-center ${
        result.match ? 'bg-green-50' : 'bg-red-50'
      }`}
    >
      <h2 className="text-2xl font-bold mb-2">
        {result.match ? 'MATCH' : 'NOT MATCH'}
      </h2>

      <p className="text-gray-700">
        Confidence:{' '}
        <span className="font-semibold">
          {(result.confidence * 100).toFixed(2)}%
        </span>
      </p>
    </div>
  )
}
