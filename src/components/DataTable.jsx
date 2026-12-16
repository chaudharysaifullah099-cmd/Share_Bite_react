function DataTable({ columns = [], children }) {
  return (
    <div className="table-card">
      <div className="table-responsive">
        <table className="table table-clean mb-0">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  )
}

export default DataTable
