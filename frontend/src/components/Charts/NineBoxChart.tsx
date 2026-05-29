import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { Box, Typography } from '@mui/material';
import { NineBoxEmployee } from '../../types';

interface Props {
  data: NineBoxEmployee[];
  height?: number;
}

const BOX_LABELS = [
  ['Solid Professional', 'Core Contributor', 'Rising Star'],
  ['Inconsistent Player', 'Key Player', 'High Potential'],
  ['Risk', 'Effective Contributor', 'Top Talent'],
];

const BOX_COLORS = [
  ['#fff3e0', '#fff9c4', '#e8f5e9'],
  ['#ffebee', '#e3f2fd', '#e8f5e9'],
  ['#ffcdd2', '#fff9c4', '#c8e6c9'],
];

export default function NineBoxChart({ data, height = 480 }: Props) {
  const scatterData = useMemo(
    () =>
      data.map((emp) => ({
        value: [emp.performanceRating, emp.potentialRating],
        name: emp.employeeName,
        jobTitle: emp.jobTitle,
        retentionRisk: emp.retentionRisk,
        itemStyle: {
          color:
            emp.retentionRisk === 'high'
              ? '#f44336'
              : emp.retentionRisk === 'medium'
              ? '#ff9800'
              : '#4caf50',
        },
      })),
    [data],
  );

  const option = {
    grid: { left: 60, right: 20, top: 20, bottom: 60 },
    xAxis: {
      type: 'value',
      name: 'Performance',
      nameLocation: 'center',
      nameGap: 40,
      min: 0.5,
      max: 5.5,
      splitNumber: 5,
      axisLabel: {
        formatter: (v: number) => ['', 'Low', '', 'Mid', '', 'High'][Math.round(v)] || String(v),
      },
    },
    yAxis: {
      type: 'value',
      name: 'Potential',
      nameLocation: 'center',
      nameGap: 45,
      min: 0.5,
      max: 5.5,
      splitNumber: 5,
      axisLabel: {
        formatter: (v: number) => ['', 'Low', '', 'Mid', '', 'High'][Math.round(v)] || String(v),
      },
    },
    series: [
      {
        type: 'scatter',
        data: scatterData,
        symbolSize: 14,
        label: {
          show: true,
          formatter: '{a}',
          position: 'top',
          fontSize: 10,
        },
        emphasis: {
          label: {
            show: true,
            formatter: (params: { name: string; data: { jobTitle: string } }) =>
              `${params.name}\n${params.data.jobTitle}`,
          },
        },
      },
    ],
    tooltip: {
      formatter: (params: { name: string; value: number[]; data: { jobTitle: string; retentionRisk: string } }) =>
        `<b>${params.name}</b><br/>${params.data.jobTitle}<br/>` +
        `Performance: ${params.value[0]}<br/>Potential: ${params.value[1]}<br/>` +
        `Retention Risk: ${params.data.retentionRisk}`,
    },
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gridTemplateRows: 'repeat(3, 1fr)',
          position: 'absolute',
          width: 'calc(100% - 80px)',
          height: height - 80,
          ml: '60px',
          mt: '20px',
          pointerEvents: 'none',
          opacity: 0.15,
        }}
      >
        {[2, 1, 0].map((row) =>
          [0, 1, 2].map((col) => (
            <Box
              key={`${row}-${col}`}
              sx={{
                bgcolor: BOX_COLORS[row][col],
                border: '1px solid rgba(0,0,0,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography variant="caption" fontWeight={600} textAlign="center">
                {BOX_LABELS[row][col]}
              </Typography>
            </Box>
          )),
        )}
      </Box>
      <ReactECharts option={option} style={{ height }} />
    </Box>
  );
}
