import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { clients } from '../data/clients';
import { calculateOverallScore, calculateParameterScore } from '../utils/evaluation';

ChartJS.register(ArcElement, Tooltip, Legend);

const Evaluation = () => {
  const { entityId } = useParams();
  const navigate = useNavigate();

  const client = clients.find(c => c.entity_id === entityId);

  if (!client) {
    return (
      <div>
        <h1>Client not found</h1>
        <button className="back-button" onClick={() => navigate('/')}>
          Back to Clients
        </button>
      </div>
    );
  }

  // Calculate comprehensive credit risk score
  const score = calculateOverallScore(client);

  // Calculate individual scores for the last three metrics
  const pdScore = calculateParameterScore('pd_1y_pct', client.pd_1y_pct, 'pd_1y_pct');
  const lgdScore = calculateParameterScore('lgd_pct', client.lgd_pct, 'lgd_pct');
  const overallScore = score;

  // Helper function to create gauge chart data
  const createGaugeData = (value, maxValue = 100) => ({
    labels: ['Value', 'Remaining'],
    datasets: [
      {
        data: [value, maxValue - value],
        backgroundColor: [
          value >= 70 ? '#4caf50' : value >= 50 ? '#FF9800' : '#f44336',
          '#e0e0e0'
        ],
        borderWidth: 0,
      },
    ],
  });

  // Gauge chart options
  const chartOptions = {
    rotation: -90,
    circumference: 180,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div>
      <button className="back-button" onClick={() => navigate('/')}>
        Back to Clients
      </button>
      
      <h1>Evaluation: {client.entity_name}</h1>
      
      {/* Three Separate Gauges */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-around', 
        flexWrap: 'wrap',
        margin: '40px auto',
        maxWidth: '1200px',
        gap: '30px'
      }}>
        {/* Gauge 1: Probability of Default */}
        <div style={{ textAlign: 'center', flex: '1', minWidth: '250px' }}>
          <h3>Probability of Default (PD)</h3>
          <div style={{ height: '200px', position: 'relative', margin: '20px auto' }}>
            <Doughnut 
              data={createGaugeData(pdScore, 100)} 
              options={chartOptions} 
            />
            <div style={{
              position: 'absolute',
              bottom: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '24px',
              fontWeight: 'bold',
              color: pdScore >= 70 ? '#4caf50' : pdScore >= 50 ? '#FF9800' : '#f44336'
            }}>
              {client.pd_1y_pct}%
            </div>
          </div>
          <p style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
            Score: {pdScore}/100
          </p>
        </div>

        {/* Gauge 2: Loss Given Default */}
        <div style={{ textAlign: 'center', flex: '1', minWidth: '250px' }}>
          <h3>Loss Given Default (LGD)</h3>
          <div style={{ height: '200px', position: 'relative', margin: '20px auto' }}>
            <Doughnut 
              data={createGaugeData(lgdScore, 100)} 
              options={chartOptions} 
            />
            <div style={{
              position: 'absolute',
              bottom: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '24px',
              fontWeight: 'bold',
              color: lgdScore >= 70 ? '#4caf50' : lgdScore >= 50 ? '#FF9800' : '#f44336'
            }}>
              {client.lgd_pct}%
            </div>
          </div>
          <p style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
            Score: {lgdScore}/100
          </p>
        </div>

        {/* Gauge 3: Overall Credit Risk Score */}
        <div style={{ textAlign: 'center', flex: '1', minWidth: '250px' }}>
          <h3>Overall Credit Risk Score</h3>
          <div style={{ height: '200px', position: 'relative', margin: '20px auto' }}>
            <Doughnut 
              data={createGaugeData(overallScore, 100)} 
              options={chartOptions} 
            />
            <div style={{
              position: 'absolute',
              bottom: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '24px',
              fontWeight: 'bold',
              color: overallScore >= 70 ? '#4caf50' : overallScore >= 50 ? '#FF9800' : '#f44336'
            }}>
              {overallScore}/100
            </div>
          </div>
          <p style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
            Risk: {overallScore >= 70 ? 'Low' : overallScore >= 50 ? 'Medium' : 'High'}
          </p>
        </div>
      </div>

      <div style={{ textAlign: 'center', margin: '20px' }}>
        <h2>Credit Risk Score: {score}/100</h2>
        <p><strong>Entity ID:</strong> {client.entity_id}</p>
        <p><strong>Sector:</strong> {client.sector}</p>
        <p><strong>Country:</strong> {client.country}</p>
        <p><strong>Revenue:</strong> ${client.revenue_usd_m.toLocaleString()}M USD</p>
      </div>

      {/* Parameter Scores Breakdown */}
      <div style={{ margin: '40px auto', maxWidth: '800px', padding: '20px' }}>
        <h3>Parameter Scores Breakdown</h3>
        <table style={{ width: '100%', marginTop: '20px' }}>
          <thead>
            <tr style={{ backgroundColor: '#4CAF50', color: 'white' }}>
              <th style={{ padding: '10px', textAlign: 'left' }}>Parameter</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Value</th>
              <th style={{ padding: '10px', textAlign: 'center' }}>Score</th>
              <th style={{ padding: '10px', textAlign: 'center' }}>Weight</th>
            </tr>
          </thead>
          <tbody>
            {[
              { key: 'current_ra', label: 'Current Ratio', value: client.current_ra, weight: '15%' },
              { key: 'quick_rati', label: 'Quick Ratio', value: client.quick_rati, weight: '10%' },
              { key: 'dso_days', label: 'Days Sales Outstanding', value: client.dso_days, weight: '10%' },
              { key: 'revenue_c', label: 'Revenue Change (%)', value: client.revenue_c, weight: '10%' },
              { key: 'pd_1y_pct', label: 'Probability of Default (%)', value: client.pd_1y_pct, weight: '20%' },
              { key: 'lgd_pct', label: 'Loss Given Default (%)', value: client.lgd_pct, weight: '15%' },
              { key: 'auditor', label: 'Auditor Type', value: client.auditor, weight: '3%' },
              { key: 'country_ri', label: 'Country Risk', value: client.country_ri, weight: '2%' },
              { key: 'legal_covenant', label: 'Legal Covenant', value: client.legal_covenant, weight: '5%' },
              { key: 'years_in_ownership', label: 'Years in Ownership', value: client.years_in_ownership, weight: '5%' },
              { key: 'tig_governanc', label: 'Governance Score', value: client.tig_governanc, weight: '5%' },
              { key: 'collateral_cove', label: 'Collateral Coverage (%)', value: client.collateral_cove, weight: '5%' }
            ].map(param => {
              const paramScore = calculateParameterScore(param.key, param.value, param.key);
              return (
                <tr key={param.key} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{param.label}</td>
                  <td style={{ padding: '10px' }}>{param.value}</td>
                  <td style={{ padding: '10px', textAlign: 'center' }}>
                    <span style={{ 
                      color: paramScore >= 70 ? '#4CAF50' : paramScore >= 50 ? '#FF9800' : '#f44336',
                      fontWeight: 'bold'
                    }}>
                      {paramScore}/100
                    </span>
                  </td>
                  <td style={{ padding: '10px', textAlign: 'center' }}>{param.weight}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Evaluation;
