import React, { useRef, useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions, ScaledSize } from 'react-native';
import { SvgChart, SVGRenderer } from '@wuba/react-native-echarts';
import * as echarts from 'echarts/core';
import { LineChart, ScatterChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
} from 'echarts/components';
import type {
  ChartDisplayData,
  ScatterData,
} from '@/viewModels/mylifechart/types';
import { colors } from '@/components/ui';
import { translate } from '@/lib';

// Register required components
echarts.use([
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  SVGRenderer,
  LineChart,
  ScatterChart,
]);

interface MyLifeChartGraphProps {
  data: ChartDisplayData;
  isLoading: boolean;
  emptyText?: string;
  onDataPointClick?: (postIds: (number | string)[]) => void;
}

const MyLifeChartGraph: React.FC<MyLifeChartGraphProps> = ({
  data,
  isLoading,
  emptyText = 'No Data',
  onDataPointClick,
}) => {
  const chartRef = useRef(null);
  const isInitializedCart = useRef(false);
  const [chart, setChart] = useState<echarts.ECharts>();
  const [windowSize, setWindowSize] = useState(Dimensions.get('window'));
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    windowSize.height > windowSize.width ? 'portrait' : 'landscape',
  );

  useEffect(() => {
    const onChange = ({ window }: { window: ScaledSize }) => {
      setWindowSize(window);
      // 判断屏幕方向
      setOrientation(window.height > window.width ? 'portrait' : 'landscape');
    };
    const subscription = Dimensions.addEventListener('change', onChange);
    return () => subscription.remove();
  }, []);

  // 根据屏幕方向计算图表尺寸
  const getChartDimensions = useCallback(() => {
    const padding = 40; // 两侧边距总和
    let width = windowSize.width - padding;
    let height = 450; // 默认高度

    // 确保尺寸合理
    if (width < 200) width = 200;
    if (height < 200) height = 200;

    return { width, height };
  }, [windowSize]);

  // Generate data format required for the chart
  const generateChartData = useCallback(() => {
    // Use current data or last valid data
    const currentData = data;

    // Ensure data is valid
    if (!currentData || currentData.length === 0) {
      return { xAxisData: [], avgData: [], scatterData: [] };
    }

    // X-axis data
    const xAxisData = currentData.map(item => item.label);
    // Line chart data - Mood average values
    const avgData = currentData.map(item => item.average);
    // Scatter chart data - All mood points
    const scatterData: ScatterData[] = currentData.flatMap((item, idx) =>
      item.dataPoints.map(dp => ({
        value: [idx, dp.motionRate],
        postIds: dp.postIds,
        mood: dp.motionRate,
      })),
    );
    return { xAxisData, avgData, scatterData };
  }, [data]);

  const handleChartClick = useCallback(
    (params: echarts.ECElementEvent) => {
      if (
        params.componentSubType === 'scatter' &&
        params.data &&
        typeof params.data === 'object' &&
        'postIds' in params.data
      ) {
        // Ensure proper type casting with additional type guard
        const postIds = params.data.postIds;
        if (Array.isArray(postIds)) {
          onDataPointClick?.(postIds);
        }
      }
    },
    [onDataPointClick],
  );
  // xAxis config method
  const getXAxis = (xAxisData: string[]) => ({
    type: 'category',
    data: xAxisData,
    axisLine: {
      lineStyle: {
        color: 'rgba(0, 0, 0, 0.12)',
      },
    },
    axisTick: {
      show: false,
    },
    axisLabel: {
      color: 'rgba(0, 0, 0, 0.84)',
      fontSize: 12,
      fontFamily: 'PingFang TC',
      padding: 10,
    },
  });

  // yAxis config method
  const getYAxis = () => ({
    type: 'value',
    min: -10,
    max: 10,
    interval: 5,
    splitLine: {
      lineStyle: {
        color: 'rgba(0, 0, 0, 0.12)',
        type: 'dashed',
        dashOffset: 4,
        dashLength: 4,
      },
    },
    axisLabel: {
      formatter: (value: number) => {
        if (value > 0) return '+' + value;
        return value;
      },
      color: 'rgba(0, 0, 0, 0.84)',
      fontSize: 12,
      fontFamily: 'PingFang TC',
      inside: true,
    },
    axisLine: {
      show: false,
    },
    axisTick: {
      show: false,
    },
  });

  // grid config method
  const getGrid = () => ({
    top: 40,
    left: -8,
    right: -8,
    bottom: 10,
    containLabel: true,
  });

  // series config method
  const getSeries = (avgData: number[], scatterData: ScatterData[]) => [
    {
      name: translate('myLifeChart.graph.avgTrend'),
      type: 'line',
      data: avgData,
      smooth: false,
      symbolSize: 6,
      symbol: 'none',
      itemStyle: {
        color: '#FFA0A4',
      },
      lineStyle: {
        color: '#FFA0A4',
        width: 2,
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            {
              offset: 0,
              color: '#C1D9FF',
            },
            {
              offset: 1,
              color: 'rgba(255, 201, 201, 0)',
            },
          ],
        },
      },
      z: 1,
    },
    {
      name: 'touchArea',
      type: 'scatter',
      data: scatterData,
      symbolSize: 40,
      itemStyle: {
        color: 'rgba(0,0,0,0)',
      },
      z: 0,
    },
    {
      name: translate('myLifeChart.graph.moodRecord'),
      type: 'scatter',
      data: scatterData,
      symbolSize: 10,
      z: 2,
      itemStyle: {
        color: function (params: echarts.ECElementEvent) {
          // Choose different colors based on mood value
          if (
            params.data &&
            typeof params.data === 'object' &&
            'mood' in params.data
          ) {
            const mood = params.data.mood;
            // Set different colors for each mood value
            const colorMap: Record<number, string> = {
              10: '#1E90FF', // Deep blue
              9: '#4169E1', // Royal blue
              8: '#00BFFF', // Bright blue
              7: '#87CEFA', // Light sky blue
              6: '#87CEEB', // Sky blue
              5: '#ADD8E6', // Light blue
              4: '#B0E0E6', // Powder blue
              3: '#E0FFFF', // Light cyan
              2: '#AFEEEE', // Pale turquoise
              1: '#E6E6FA', // Lavender
              0: '#DBA5D5', // Keep original purple
              '-1': '#FFE4E1', // Misty rose
              '-2': '#FFC0CB', // Pink
              '-3': '#FFB6C1', // Light pink
              '-4': '#FF69B4', // Hot pink
              '-5': '#FF1493', // Deep pink
              '-6': '#DB7093', // Pale violet red
              '-7': '#FF6347', // Tomato
              '-8': '#FF4500', // Orange red
              '-9': '#FF0000', // Red
              '-10': '#B22222', // Firebrick
            };
            // eslint-disable-next-line
            if (typeof mood === 'number') {
              return colorMap[mood] || '#CCCCCC'; // Default gray
            }
          }
          return '#CCCCCC';
        },
      },
    },
  ];

  // tooltip config method
  // const getTooltip = () => ({
  //   trigger: 'item',
  //   formatter: (params: echarts.ECElementEvent) => {
  //     if (params.componentSubType === 'scatter') {
  //       if (
  //         params.data &&
  //         typeof params.data === 'object' &&
  //         'mood' in params.data
  //       ) {
  //         const mood = params.data.mood;
  //         if (mood !== null && mood !== undefined) {
  //           return `${translate('myLifeChart.graph.mood')}: ${String(mood)}`;
  //         }
  //       }
  //     }
  //     if (params.value !== null && params.value !== undefined) {
  //       return `${translate('myLifeChart.graph.avg')}: ${String(params.value)}`;
  //     }
  //     return '';
  //   },
  // });

  // Main option assembly
  const getOption = useCallback(() => {
    const { xAxisData, avgData, scatterData } = generateChartData();
    return {
      grid: getGrid(),
      // tooltip: getTooltip(),
      xAxis: getXAxis(xAxisData),
      yAxis: getYAxis(),
      series: getSeries(avgData, scatterData),
    };
  }, [generateChartData]);

  useEffect(() => {
    if (!chart) return;
    if (isLoading) {
      // chart?.showLoading();
      chart.showLoading('default', {
        text: translate('myLifeChart.graph.loading'),
        color: colors.primary[300],
      });
    } else {
      chart?.hideLoading();
    }
  }, [isLoading, chart]);

  // 修改初始化函数
  useEffect(() => {
    if (isInitializedCart.current) return;

    const initChartFn = () => {
      if (!chartRef.current && chart) return;

      if (chart) {
        chart.dispose();
      }

      try {
        const { width, height } = getChartDimensions();

        const newChart = echarts.init(chartRef.current, 'light', {
          renderer: 'svg',
          width: width,
          pointerSize: 20,
          height: height,
        });

        // 数据预处理和检验
        const options = getOption();
        if (!options || typeof options !== 'object') {
          console.error('图表配置无效');
          return;
        }

        // 设置图表选项
        newChart.setOption(options, true); // 使用 true 强制清除和重建

        // 设置点击事件
        newChart.on('click', handleChartClick);

        // 更新图表状态
        setChart(newChart);
        isInitializedCart.current = true;
      } catch (error) {
        console.error('Error initializing chart:', error);
        isInitializedCart.current = false; // 重置状态，允许再次尝试初始化
      }
    };

    initChartFn();

    return () => {
      if (chart) {
        try {
          chart.dispose();
        } catch (error) {
          console.error('图表销毁出错:', error);
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chart, getOption, handleChartClick, windowSize, getChartDimensions]);

  useEffect(() => {
    try {
      if (!chart) return;

      chart.setOption(getOption());
    } catch (error) {
      console.error('Failed to update chart:', error);
    }
  }, [chart, getOption, data]); // 依賴 data 確保數據變化時更新

  // 修改 resize 处理
  useEffect(() => {
    if (!chart) return;

    const handleResize = () => {
      try {
        const { width, height } = getChartDimensions();
        chart.resize({ width, height });
      } catch (error) {
        console.error('图表调整大小出错:', error);
      }
    };

    const subscription = Dimensions.addEventListener('change', handleResize);

    return () => {
      subscription.remove();
    };
  }, [chart, windowSize, getChartDimensions]);

  // 监听屏幕方向变化，需要重新初始化图表
  useEffect(() => {
    // 当屏幕方向变化时，重置初始化状态以触发重新初始化
    isInitializedCart.current = false;

    if (chart) {
      try {
        // 先销毁现有图表
        chart.dispose();
        setChart(undefined);
      } catch (error) {
        console.error('销毁图表出错:', error);
      }
    }

    // 延迟一点执行初始化，确保DOM已更新
    const timer = setTimeout(() => {
      if (chartRef.current) {
        const initChartFn = () => {
          try {
            const { width, height } = getChartDimensions();

            const newChart = echarts.init(chartRef.current, 'light', {
              renderer: 'svg',
              width: width,
              pointerSize: 20,
              height: height,
            });

            const options = getOption();
            if (!options || typeof options !== 'object') {
              console.error('图表配置无效');
              return;
            }

            newChart.setOption(options, true);
            newChart.on('click', handleChartClick);
            setChart(newChart);
            isInitializedCart.current = true;
          } catch (error) {
            console.error('重新初始化图表出错:', error);
          }
        };

        initChartFn();
      }
    }, 300);

    return () => {
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orientation]);

  const renderContent = () => {
    if (!data) {
      return (
        <View style={styles.container}>
          <View
            style={[
              styles.chartContainer,
              { height: getChartDimensions().height },
            ]}>
            <Text>{emptyText}</Text>
          </View>
        </View>
      );
    }
    return (
      <View style={styles.container}>
        <View
          style={[
            styles.chartContainer,
            { height: getChartDimensions().height },
          ]}>
          <SvgChart ref={chartRef} />
        </View>
        {/* Figma-inspired bottom view */}
        <View style={styles.bottomInfoBox}>
          <View style={styles.legendItem}>
            <View style={styles.trendLine} />
            <Text className="text-xs font-base_400 text-textColors-primary text-center">
              {translate('myLifeChart.graph.avgTrend')}
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#8AB7FE' }]} />
            <Text className="text-xs font-base_400 text-textColors-primary text-center">
              {translate('myLifeChart.graph.happy')}
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#DBA5D5' }]} />
            <Text className="text-xs font-base_400 text-textColors-primary text-center">
              {translate('myLifeChart.graph.calm')}
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#FD8788' }]} />
            <Text className="text-xs font-base_400 text-textColors-primary text-center">
              {translate('myLifeChart.graph.unhappy')}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // Main return statement
  return renderContent();
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },

  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'white',
  },

  chartContainer: {
    overflow: 'hidden',
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },

  bottomInfoBox: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 20,
    flexWrap: 'wrap', // 允许在小屏幕上换行
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  legendText: {
    color: 'rgba(0, 0, 0, 0.84)',
    fontSize: 12,
    fontFamily: 'PingFang TC',
    fontWeight: '400',
  },

  trendLine: {
    width: 10,
    height: 2,
    backgroundColor: '#FFA0A4',
  },

  dataPointInfo: {
    alignItems: 'center',
    marginBottom: 12,
  },
});

export default React.memo(MyLifeChartGraph);
