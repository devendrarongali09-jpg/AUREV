
import { useEffect, useState, useCallback } from 'react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line
} from 'recharts';

import * as XLSX from 'xlsx';

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

import './Analytics.css';

const API_URL = `${import.meta.env.VITE_API_BASE_URL || 'https://aurev-backend.onrender.com'}/api/interests/analytics/`;

const COLORS = ['#292721', '#a58b64', '#7b8b78', '#c6bba8'];

function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [period, setPeriod] = useState('monthly');
  const [lastUpdated, setLastUpdated] = useState(null);

  // FETCH ANALYTICS
  const fetchAnalytics = useCallback(async (showLoading = false) => {
    try {
      if (showLoading) {
        setRefreshing(true);
      }

      const response = await fetch(
        `${API_URL}?period=${period}`
      );

      if (!response.ok) {
        throw new Error('Failed to load analytics');
      }

      const data = await response.json();

      setAnalytics(data);
      setError('');
      setLastUpdated(new Date());

    } catch (err) {
      console.error('Analytics error:', err);
      setError(err.message);

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [period]);

  // INITIAL FETCH AND AUTO REFRESH
  useEffect(() => {
    fetchAnalytics();

    const interval = setInterval(() => {
      fetchAnalytics();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchAnalytics]);

  // MANUAL REFRESH
  const handleRefresh = () => {
    fetchAnalytics(true);
  };

  // SAFE DATA
  const products = analytics?.product_interest || [];
  const categories = analytics?.category_interest || [];

  const trends =
    analytics?.trend_interest ||
    analytics?.monthly_interest ||
    [];

  // PRODUCT RANKING
  let currentRank = 0;
  let previousCount = null;

  const rankedProducts = [...products]
    .sort((a, b) =>
      (b.interest_count || 0) - (a.interest_count || 0)
    )
    .map((item, index) => {
      if (
        index === 0 ||
        item.interest_count !== previousCount
      ) {
        currentRank = index + 1;
      }

      previousCount = item.interest_count;

      return {
        ...item,
        rank: currentRank
      };
    });

  // PRODUCT CHART DATA
  const productData = products.map(item => ({
    name:
      item.product_name ||
      item.product__name ||
      'Unknown Product',

    interests: item.interest_count || 0
  }));

  // CATEGORY CHART DATA
  const categoryData = categories.map(item => ({
    name:
      item.product__category ||
      item.product_category ||
      'Unknown',

    value: item.interest_count || 0
  }));

  // TREND CHART DATA
  const trendData = trends.map(item => ({
    period: new Date(
      item.period || item.month
    ).toLocaleDateString('en-IN', {
      month: period === 'monthly' ? 'short' : undefined,
      year: 'numeric'
    }),

    interests: item.interest_count || 0,
    shoppers: item.shopper_count || 0
  }));

  const total = analytics?.total_interests || 0;

  // EXPORT CSV
  const exportCSV = () => {
    if (!analytics) return;

    const rows = [
      ['AUREV ANALYTICS REPORT'],
      [],
      ['Business Summary'],
      ['Total Interests', total],
      ['Unique Shoppers', analytics.unique_shoppers || 0],
      ['Products Tracked', products.length],
      [],
      ['Product Interest'],
      ['Product Name', 'Interest Count', 'Shopper Count'],

      ...products.map(item => [
        item.product_name || item.product__name || 'Unknown',
        item.interest_count || 0,
        item.shopper_count || 0
      ]),

      [],
      ['Category Interest'],
      ['Category', 'Interest Count', 'Shopper Count'],

      ...categories.map(item => [
        item.product__category ||
        item.product_category ||
        'Unknown',
        item.interest_count || 0,
        item.shopper_count || 0
      ]),

      [],
      ['Customer Trends'],
      ['Period', 'Interests', 'Unique Shoppers'],

      ...trendData.map(item => [
        item.period,
        item.interests,
        item.shoppers
      ])
    ];

    const csvContent = rows
      .map(row =>
        row.map(value =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n');

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'AUREV_Analytics_Report.csv';

    link.click();

    URL.revokeObjectURL(url);
  };

  // EXPORT EXCEL
  const exportExcel = () => {
    if (!analytics) return;

    const workbook = XLSX.utils.book_new();

    // SUMMARY SHEET
    const summary = [
      ['AUREV BUSINESS ANALYTICS'],
      ['Generated', new Date().toLocaleString('en-IN')],
      [],
      ['Metric', 'Value'],
      ['Total Interests', total],
      ['Unique Shoppers', analytics.unique_shoppers || 0],
      ['Products Tracked', products.length]
    ];

    const summarySheet = XLSX.utils.aoa_to_sheet(summary);

    XLSX.utils.book_append_sheet(
      workbook,
      summarySheet,
      'Dashboard Summary'
    );

    // PRODUCT SHEET
    const productSheet = XLSX.utils.json_to_sheet(
      products.map(item => ({
        Product:
          item.product_name ||
          item.product__name ||
          'Unknown',

        Interests: item.interest_count || 0,
        Shoppers: item.shopper_count || 0
      }))
    );

    XLSX.utils.book_append_sheet(
      workbook,
      productSheet,
      'Product Interest'
    );

    // CATEGORY SHEET
    const categorySheet = XLSX.utils.json_to_sheet(
      categories.map(item => ({
        Category:
          item.product__category ||
          item.product_category ||
          'Unknown',

        Interests: item.interest_count || 0,
        Shoppers: item.shopper_count || 0
      }))
    );

    XLSX.utils.book_append_sheet(
      workbook,
      categorySheet,
      'Category Interest'
    );

    // TREND SHEET
    const trendSheet = XLSX.utils.json_to_sheet(
      trendData.map(item => ({
        Period: item.period,
        Interests: item.interests,
        Shoppers: item.shoppers
      }))
    );

    XLSX.utils.book_append_sheet(
      workbook,
      trendSheet,
      'Customer Trends'
    );

    XLSX.writeFile(
      workbook,
      'AUREV_Analytics_Report.xlsx'
    );
  };

  // EXPORT PDF
  const exportPDF = () => {
    if (!analytics) return;

    const doc = new jsPDF();

    // REPORT HEADER
    doc.setFontSize(21);
    doc.setTextColor(41, 39, 33);

    doc.text('AUREV Analytics Report', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);

    doc.text(
      'Business Intelligence - Customer Interest Overview',
      14,
      28
    );

    doc.text(
      `Generated: ${new Date().toLocaleString('en-IN')}`,
      14,
      35
    );

    // SUMMARY
    doc.setFontSize(15);
    doc.setTextColor(41, 39, 33);

    doc.text('Business Summary', 14, 47);

    autoTable(doc, {
      startY: 52,

      head: [['Metric', 'Value']],

      body: [
        ['Total Interests', total],
        ['Unique Shoppers', analytics.unique_shoppers || 0],
        ['Products Tracked', products.length]
      ],

      theme: 'grid',

      headStyles: {
        fillColor: [41, 39, 33]
      }
    });

    // PRODUCT INTEREST
    let nextY = doc.lastAutoTable.finalY + 12;

    doc.setFontSize(15);
    doc.text('Product Interest', 14, nextY);

    autoTable(doc, {
      startY: nextY + 5,

      head: [
        ['Product Name', 'Interest Count', 'Shopper Count']
      ],

      body: products.map(item => [
        item.product_name ||
        item.product__name ||
        'Unknown',

        item.interest_count || 0,
        item.shopper_count || 0
      ]),

      theme: 'grid',

      headStyles: {
        fillColor: [41, 39, 33]
      }
    });

    // CATEGORY INTEREST
    nextY = doc.lastAutoTable.finalY + 12;

    doc.setFontSize(15);
    doc.text('Category Interest', 14, nextY);

    autoTable(doc, {
      startY: nextY + 5,

      head: [
        ['Category', 'Interest Count', 'Shopper Count']
      ],

      body: categories.map(item => [
        item.product__category ||
        item.product_category ||
        'Unknown',

        item.interest_count || 0,
        item.shopper_count || 0
      ]),

      theme: 'grid',

      headStyles: {
        fillColor: [41, 39, 33]
      }
    });

    // CUSTOMER TRENDS
    nextY = doc.lastAutoTable.finalY + 12;

    if (nextY > 250) {
      doc.addPage();
      nextY = 20;
    }

    doc.setFontSize(15);
    doc.text('Customer Interest Trends', 14, nextY);

    autoTable(doc, {
      startY: nextY + 5,

      head: [
        ['Period', 'Interests', 'Unique Shoppers']
      ],

      body: trendData.map(item => [
        item.period,
        item.interests,
        item.shoppers
      ]),

      theme: 'grid',

      headStyles: {
        fillColor: [41, 39, 33]
      }
    });

    // PAGE FOOTER
    const pageCount = doc.internal.getNumberOfPages();

    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);

      const pageHeight =
        doc.internal.pageSize.getHeight();

      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);

      doc.text(
        `AUREV Business Insights | Page ${i} of ${pageCount}`,
        14,
        pageHeight - 10
      );
    }

    // DOWNLOAD
    doc.save('AUREV_Analytics_Report.pdf');
  };

  // LOADING
  if (loading) {
    return (
      <section className="aurev-analytics">
        Loading AUREV Analytics...
      </section>
    );
  }

  // ERROR
  if (error && !analytics) {
    return (
      <section className="aurev-analytics">
        Analytics error: {error}

        <button onClick={handleRefresh}>
          Try Again
        </button>
      </section>
    );
  }

  if (!analytics) {
    return (
      <section className="aurev-analytics">
        No analytics data available.
      </section>
    );
  }

  return (
    <section className="aurev-analytics">

      {/* HEADER */}
      <div className="analytics-header">

        <div>
          <span className="analytics-eyebrow">
            BUSINESS INTELLIGENCE
          </span>

          <h2>AUREV Analytics</h2>

          <p>
            Understand customer interest and product demand.
          </p>

          {lastUpdated && (
            <p className="analytics-updated">
              Last updated: {lastUpdated.toLocaleTimeString('en-IN')}
              {' '}· Auto refresh: 30 seconds
            </p>
          )}

          {error && (
            <p role="alert">
              Refresh failed: {error}. Showing last available data.
            </p>
          )}
        </div>

        <div className="analytics-actions">

          <span className="analytics-live">
            ● LIVE DATA
          </span>

          <button
            className="analytics-refresh-btn"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? 'Refreshing...' : '↻ Refresh Now'}
          </button>

          <button
            className="analytics-export-btn"
            onClick={exportCSV}
          >
            ↓ Export CSV
          </button>

          <button
            className="analytics-export-excel-btn"
            onClick={exportExcel}
          >
            ↓ Export Excel
          </button>

          <button
            className="analytics-export-pdf-btn"
            onClick={exportPDF}
          >
            ↓ Export PDF
          </button>

        </div>

      </div>

      {/* SUMMARY CARDS */}
      <div className="analytics-cards">

        <div className="analytics-card">
          <span>TOTAL INTERESTS</span>
          <h3>{total}</h3>
          <p>Customer notifications registered</p>
        </div>

        <div className="analytics-card">
          <span>UNIQUE SHOPPERS</span>
          <h3>{analytics.unique_shoppers || 0}</h3>
          <p>Individual interested shoppers</p>
        </div>

        <div className="analytics-card">
          <span>PRODUCTS TRACKED</span>
          <h3>{products.length}</h3>
          <p>Products receiving interest</p>
        </div>

      </div>

      {/* TOP PRODUCTS */}
      <div className="analytics-panel top-products">

        <h3>Top Interested Products</h3>

        <p className="panel-subtitle">
          Products ranked by customer demand
        </p>

        {rankedProducts.map((item, index) => (
          <div
            className="interest-row"
            key={item.product_id ?? index}
          >
            <span className="product-rank">
              #{item.rank}
            </span>

            <div className="product-info">

              <strong>
                {item.product_name ||
                item.product__name ||
                'Unknown Product'}
              </strong>

              <p>
                {item.interest_count} customer interest
              </p>

            </div>

            <strong>{item.interest_count}</strong>

          </div>
        ))}

        {rankedProducts.length === 0 && (
          <p>No product interest data available.</p>
        )}

      </div>

      {/* PRODUCT AND CATEGORY DETAILS */}
      <div className="analytics-details">

        <div className="analytics-panel">

          <h3>Product Interest</h3>

          <p className="panel-subtitle">
            Customer demand by product
          </p>

          {products.map((item, index) => (
            <div
              className="interest-row"
              key={item.product_id ?? index}
            >
              <span>
                {item.product_name ||
                item.product__name ||
                'Unknown Product'}
              </span>

              <strong>{item.interest_count}</strong>
            </div>
          ))}

        </div>

        <div className="analytics-panel">

          <h3>Category Interest</h3>

          <p className="panel-subtitle">
            Demand across categories
          </p>

          {categories.map((item, index) => (
            <div
              className="interest-row"
              key={item.product__category ||
              item.product_category || index}
            >
              <span>
                {item.product__category ||
                item.product_category ||
                'Unknown'}
              </span>

              <strong>{item.interest_count}</strong>
            </div>
          ))}

        </div>

      </div>

      {/* PRODUCT AND CATEGORY CHARTS */}
      <div className="analytics-charts">

        <div className="analytics-panel chart-panel">

          <h3>Product Demand</h3>

          <p className="panel-subtitle">
            Interest comparison across products
          </p>

          <div className="chart-container">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={productData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Bar
                  dataKey="interests"
                  fill="#a58b64"
                  radius={[5, 5, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        <div className="analytics-panel chart-panel">

          <h3>Category Distribution</h3>

          <p className="panel-subtitle">
            Share of total customer interest
          </p>

          <div className="chart-container">

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >

                  {categoryData.map((entry, index) => (
                    <Cell
                      key={`${entry.name}-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}

                </Pie>

                <Tooltip />
                <Legend />

              </PieChart>

            </ResponsiveContainer>

          </div>

        </div>

      </div>

      {/* CUSTOMER TRENDS */}
      <div className="analytics-panel chart-panel monthly-chart-panel">

        <div className="trends-header">

          <div>
            <h3>Customer Interest Trends</h3>

            <p className="panel-subtitle">
              Track customer demand over time
            </p>
          </div>

          <select
            value={period}
            onChange={e => setPeriod(e.target.value)}
            className="analytics-period-select"
          >
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>

        </div>

        {trendData.length > 0 ? (

          <div className="chart-container">

            <ResponsiveContainer width="100%" height="100%">

              <LineChart data={trendData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis dataKey="period" />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="interests"
                  name="Customer Interests"
                  stroke="#a58b64"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />

                <Line
                  type="monotone"
                  dataKey="shoppers"
                  name="Unique Shoppers"
                  stroke="#7b8b78"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

        ) : (
          <p>No customer trend data available yet.</p>
        )}

      </div>

      {/* FOOTER */}
      <div className="analytics-footer">
        AUREV BUSINESS INSIGHTS · CUSTOMER INTEREST OVERVIEW
      </div>

    </section>
  );
}

export default Analytics;
