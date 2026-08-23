'use client';

import { useState, useEffect } from 'react';
import { Layout, Menu, Input, Card, Button, Tag, message, Drawer, Tabs, Badge, Tooltip, Space, Typography, Divider, Select, ConfigProvider, theme as antTheme, Checkbox, Pagination, App } from 'antd';
import { SearchOutlined, CopyOutlined, StarOutlined, StarFilled, MenuOutlined, HomeOutlined, FileTextOutlined, ThunderboltOutlined, BookOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { getSpielData } from '@/lib/data';
import { QuickSpiel, DeliveryScenario, SpielCategory, EDRCases } from '@/types/spiels';

const { Header, Content, Sider } = Layout;
const { Title, Text, Paragraph } = Typography;

export default function Home() {
  const { message: messageApi } = App.useApp();
  const [selectedCategory, setSelectedCategory] = useState<SpielCategory>('outfordelivery');
  const [searchTerm, setSearchTerm] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [spielData, setSpielData] = useState(getSpielData());
  const [filteredQuickSpiels, setFilteredQuickSpiels] = useState<QuickSpiel[]>([]);
  const [filteredDeliveryScenarios, setFilteredDeliveryScenarios] = useState<DeliveryScenario[]>([]);
  const [selectedCourier, setSelectedCourier] = useState<string>('all');
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState<string>('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [parcelLocation, setParcelLocation] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [isInLastMileHub, setIsInLastMileHub] = useState<boolean>(false);
  const [returnRefundSubTab, setReturnRefundSubTab] = useState<'main' | 'payment' | 'status'>('main');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [selectedReturnStatus, setSelectedReturnStatus] = useState<string>('');
  const [returnRequestDate, setReturnRequestDate] = useState<string>('');
  const [latestUpdateDateTime, setLatestUpdateDateTime] = useState<string>('');
  const [mainSpielCurrentPage, setMainSpielCurrentPage] = useState(1);
  const mainSpielItemsPerPage = 10;
  const [orderSN, setOrderSN] = useState<string>('');
  const [selectedExpediteReason, setSelectedExpediteReason] = useState<string>('');

  useEffect(() => {
    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem('spielFavorites');
    if (savedFavorites) {
      setFavorites(new Set(JSON.parse(savedFavorites)));
    }

    // Detect dark mode from system preference
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(darkModeQuery.matches);

    // Listen for changes in theme preference
    const handleChange = (e: MediaQueryListEvent) => {
      setIsDarkMode(e.matches);
    };
    darkModeQuery.addEventListener('change', handleChange);

    // Set current date to Asia/Manila timezone
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { 
      timeZone: 'Asia/Manila',
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit' 
    };
    const formatter = new Intl.DateTimeFormat('en-US', options);
    const parts = formatter.formatToParts(now);
    const month = parts.find(p => p.type === 'month')?.value;
    const day = parts.find(p => p.type === 'day')?.value;
    const year = parts.find(p => p.type === 'year')?.value;
    setCurrentDate(`${month}-${day}-${year}`);

    return () => darkModeQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    // Filter quick spiels
    const filteredQuick = spielData.quickSpiels.filter(spiel =>
      spiel.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      spiel.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredQuickSpiels(filteredQuick);

    // Filter delivery scenarios
    const filteredDelivery = spielData.deliveryScenarios.filter(scenario =>
      Object.values(scenario).some(value =>
        value && typeof value === 'string' && value.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
    setFilteredDeliveryScenarios(filteredDelivery);
  }, [searchTerm, spielData]);

  const toggleFavorite = (id: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
      messageApi.info('Removed from favorites');
    } else {
      newFavorites.add(id);
      messageApi.success('Added to favorites');
    }
    setFavorites(newFavorites);
    localStorage.setItem('spielFavorites', JSON.stringify([...newFavorites]));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    messageApi.success('Copied to clipboard!');
  };

  const menuItems = [
    // {
    //   key: 'quick',
    //   icon: <ThunderboltOutlined />,
    //   label: 'Quick Spiels',
    // },
    // {
    //   key: 'delivery',
    //   icon: <FileTextOutlined />,
    //   label: 'Delivery Follow-Up',
    // },
    {
      key: 'expedite',
      icon: <BookOutlined />,
      label: 'Expedite Process',
    },
    {
      key: 'expediterootcause',
      icon: <BookOutlined />,
      label: 'Expedite Root Cause',
    },
    // {
    //   key: 'edr',
    //   icon: <ClockCircleOutlined />,
    //   label: 'EDR Cases',
    // },
    // {
    //   key: 'articles',
    //   icon: <BookOutlined />,
    //   label: 'RR Articles',
    // },
    {
      key: 'returnrefund',
      icon: <BookOutlined />,
      label: 'Return/Refund Root Cause',
    },
    // {
    //   key: 'rootcause',
    //   icon: <FileTextOutlined />,
    //   label: 'Root Cause Spiels',
    // },
    // {
    //   key: 'logistics',
    //   icon: <ClockCircleOutlined />,
    //   label: 'Logistics Root Cause',
    // },
    // {
    //   key: 'logisticsschedule',
    //   icon: <ClockCircleOutlined />,
    //   label: 'Logistics Schedule',
    // },
    {
      key: 'outfordelivery',
      icon: <FileTextOutlined />,
      label: 'Out For Delivery',
    },
    // {
    //   key: 'general',
    //   icon: <BookOutlined />,
    //   label: 'General Root Cause',
    // },
    // {
    //   key: 'ordercancel',
    //   icon: <FileTextOutlined />,
    //   label: 'Order Cancellation',
    // },
    // {
    //   key: 'favorites',
    //   icon: <StarOutlined />,
    //   label: 'Favorites',
    // },
  ];

  const renderQuickSpiels = () => {
    const categories = [...new Set(filteredQuickSpiels.map(s => s.category))];
    
    return (
      <div className="space-y-4 sm:space-y-6">
        {categories.map(category => (
          <Card
            key={category}
            title={<span className="font-semibold text-gray-900 dark:text-white">{category}</span>}
            className="shadow-sm hover:shadow-md transition-shadow border-gray-200 dark:border-gray-700"
            extra={<Badge count={filteredQuickSpiels.filter(s => s.category === category).length} style={{ backgroundColor: 'var(--primary)' }} />}
          >
            <Space orientation="vertical" className="w-full" size="middle">
              {filteredQuickSpiels
                .filter(spiel => spiel.category === category)
                .map((spiel, index) => {
                  const spielId = `quick-${category}-${index}`;
                  const isFavorite = favorites.has(spielId);
                  return (
                    <Card
                      key={index}
                      size="small"
                      className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-700 transition-colors"
                      extra={
                        <Space>
                          <Tooltip title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}>
                            <Button
                              type="text"
                              icon={isFavorite ? <StarFilled className="text-yellow-500" /> : <StarOutlined />}
                              onClick={() => toggleFavorite(spielId)}
                              className="hover:bg-gray-200 dark:hover:bg-gray-700"
                            />
                          </Tooltip>
                          <Tooltip title="Copy to clipboard">
                            <Button
                              type="text"
                              icon={<CopyOutlined />}
                              onClick={() => copyToClipboard(spiel.text)}
                              className="hover:bg-gray-200 dark:hover:bg-gray-700"
                            />
                          </Tooltip>
                        </Space>
                      }
                    >
                      <Paragraph ellipsis={{ rows: 3, expandable: true }} className="mb-0 text-gray-700 dark:text-gray-300">
                        {spiel.text}
                      </Paragraph>
                    </Card>
                  );
                })}
            </Space>
          </Card>
        ))}
      </div>
    );
  };

  const getEDDStatusColor = (eddStatus?: string) => {
    switch (eddStatus) {
      case 'before-edd': return 'green';
      case 'day-of-edd': return 'orange';
      case 'after-edd': return 'red';
      default: return 'default';
    }
  };

  const getEDDStatusLabel = (eddStatus?: string) => {
    switch (eddStatus) {
      case 'before-edd': return 'Before EDD';
      case 'day-of-edd': return 'Day of EDD';
      case 'after-edd': return 'After EDD';
      default: return 'Unknown';
    }
  };

  const renderDeliveryScenarios = () => {
    const groupedByEDD = {
      'before-edd': filteredDeliveryScenarios.filter(s => s.eddStatus === 'before-edd'),
      'day-of-edd': filteredDeliveryScenarios.filter(s => s.eddStatus === 'day-of-edd'),
      'after-edd': filteredDeliveryScenarios.filter(s => s.eddStatus === 'after-edd'),
      'unknown': filteredDeliveryScenarios.filter(s => !s.eddStatus || s.eddStatus === 'unknown')
    };

    return (
      <div className="space-y-4 sm:space-y-6">
        {Object.entries(groupedByEDD).map(([eddStatus, scenarios]) => 
          scenarios.length > 0 && (
            <Card
              key={eddStatus}
              title={
                <Space>
                  <ClockCircleOutlined className="text-orange-500" />
                  <span className="text-gray-900 dark:text-white">{getEDDStatusLabel(eddStatus)}</span>
                  <Badge count={scenarios.length} style={{ backgroundColor: 'var(--primary)' }} />
                </Space>
              }
              className="shadow-sm hover:shadow-md transition-shadow border-gray-200 dark:border-gray-700"
            >
              <Space orientation="vertical" className="w-full" size="middle">
                {scenarios.map((scenario, index) => {
                  const globalIndex = filteredDeliveryScenarios.indexOf(scenario);
                  const spielId = `delivery-${globalIndex}`;
                  const isFavorite = favorites.has(spielId);
                  return (
                    <Card
                      key={index}
                      size="small"
                      title={scenario.scenario || `Scenario ${index + 1}`}
                      className="bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800 hover:border-orange-300 dark:hover:border-orange-700 transition-colors"
                      extra={
                        <Space>
                          <Tag color={getEDDStatusColor(scenario.eddStatus)}>
                            {getEDDStatusLabel(scenario.eddStatus)}
                          </Tag>
                          <Tooltip title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}>
                            <Button
                              type="text"
                              icon={isFavorite ? <StarFilled className="text-yellow-500" /> : <StarOutlined />}
                              onClick={() => toggleFavorite(spielId)}
                              className="hover:bg-orange-100 dark:hover:bg-orange-800"
                            />
                          </Tooltip>
                        </Space>
                      }
                    >
                      <Space orientation="vertical" className="w-full" size="small">
                        {scenario.problem && (
                          <div>
                            <Text strong className="text-orange-600 dark:text-orange-400">Problem: </Text>
                            <Text className="text-gray-700 dark:text-gray-300">{scenario.problem}</Text>
                          </div>
                        )}
                        {scenario.rootCause && (
                          <div>
                            <Text strong className="text-red-600 dark:text-red-400">Root Cause: </Text>
                            <Text className="text-gray-700 dark:text-gray-300">{scenario.rootCause}</Text>
                          </div>
                        )}
                        {scenario.orderSituation && (
                          <div>
                            <Text strong className="text-purple-600 dark:text-purple-400">Order Situation: </Text>
                            <Text className="text-gray-700 dark:text-gray-300">{scenario.orderSituation}</Text>
                          </div>
                        )}
                        {scenario.suggestionSpiel && (
                          <Card size="small" className="bg-orange-100 dark:bg-orange-800/50 mt-2 border-orange-200 dark:border-orange-700" title="💡 Suggestion Spiel">
                            <Space className="w-full justify-between">
                              <Paragraph ellipsis={{ rows: 2, expandable: true }} className="mb-0 flex-1 text-gray-700 dark:text-gray-300">
                                {scenario.suggestionSpiel}
                              </Paragraph>
                              <Tooltip title="Copy suggestion">
                                <Button
                                  type="text"
                                  icon={<CopyOutlined />}
                                  onClick={() => copyToClipboard(scenario.suggestionSpiel || '')}
                                  className="hover:bg-orange-200 dark:hover:bg-orange-700"
                                />
                              </Tooltip>
                            </Space>
                          </Card>
                        )}
                        {scenario.acknowledgement && (
                          <Card size="small" className="bg-orange-50 dark:bg-orange-900/30 mt-2 border-orange-200 dark:border-orange-800" title="Response Script">
                            <Space className="w-full justify-between">
                              <Paragraph ellipsis={{ rows: 3, expandable: true }} className="mb-0 flex-1 text-gray-700 dark:text-gray-300">
                                {scenario.acknowledgement}
                              </Paragraph>
                              <Tooltip title="Copy script">
                                <Button
                                  type="text"
                                  icon={<CopyOutlined />}
                                  onClick={() => copyToClipboard(scenario.acknowledgement || '')}
                                  className="hover:bg-orange-200 dark:hover:bg-orange-700"
                                />
                              </Tooltip>
                            </Space>
                          </Card>
                        )}
                        {scenario.reasonCode && (
                          <div>
                            <Tag color="orange">{scenario.reasonCode}</Tag>
                          </div>
                        )}
                      </Space>
                    </Card>
                  );
                })}
              </Space>
            </Card>
          )
        )}
      </div>
    );
  };

  const renderExpediteProcess = () => {
    return (
      <div className="space-y-3 sm:space-y-4">
        {spielData.expediteProcesses.map((process, index) => (
          <Card
            key={index}
            title={process.scenario || process.reasonCode || `Process ${index + 1}`}
            className="shadow-sm hover:shadow-md transition-shadow border-gray-200 dark:border-gray-700"
            extra={
              process.kbArticle && (
                <Tag color="orange">KB: {process.kbArticle}</Tag>
              )
            }
          >
            <Space orientation="vertical" className="w-full" size="small">
              {process.background && (
                <div>
                  <Text strong className="text-orange-600 dark:text-orange-400">Background: </Text>
                  <Paragraph className="mb-0 text-gray-700 dark:text-gray-300">{process.background}</Paragraph>
                </div>
              )}
              {process.solution && (
                <div>
                  <Text strong className="text-green-600 dark:text-green-400">Solution: </Text>
                  <Paragraph className="mb-0 text-gray-700 dark:text-gray-300">{process.solution}</Paragraph>
                </div>
              )}
              {process.link && (
                <div>
                  <Text strong className="text-blue-600 dark:text-blue-400">Link: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{process.link}</Text>
                </div>
              )}
              {process.procedure && (
                <Card size="small" className="bg-orange-50 dark:bg-orange-900/30 mt-2 border-orange-200 dark:border-orange-800" title="📋 Procedure">
                  <Space className="w-full justify-between">
                    <Paragraph ellipsis={{ rows: 3, expandable: true }} className="mb-0 flex-1 text-gray-700 dark:text-gray-300">
                      {process.procedure}
                    </Paragraph>
                    <Tooltip title="Copy procedure">
                      <Button
                        type="text"
                        icon={<CopyOutlined />}
                        onClick={() => copyToClipboard(process.procedure || '')}
                        className="hover:bg-orange-200 dark:hover:bg-orange-700"
                      />
                    </Tooltip>
                  </Space>
                </Card>
              )}
              {process.additionalInfo && (
                <Card size="small" className="bg-blue-50 dark:bg-blue-900/30 mt-2 border-blue-200 dark:border-blue-800" title="ℹ️ Additional Information">
                  <Paragraph ellipsis={{ rows: 2, expandable: true }} className="mb-0 text-gray-700 dark:text-gray-300">
                    {process.additionalInfo}
                  </Paragraph>
                </Card>
              )}
              {process.reasonCode && (
                <div>
                  <Tag color="orange">{process.reasonCode}</Tag>
                </div>
              )}
            </Space>
          </Card>
        ))}
      </div>
    );
  };

  const renderExpediteRootCause = () => {
    // Function to check EDD status
    const checkEDDStatus = (edd: string, current: string): 'before-edd' | 'day-of-edd' | 'after-edd' => {
      if (!edd || !current) return 'before-edd';
      
      const eddDate = new Date(edd);
      const currentDate = new Date(current);
      
      // Reset time to compare dates only
      eddDate.setHours(0, 0, 0, 0);
      currentDate.setHours(0, 0, 0, 0);
      
      const diffTime = currentDate.getTime() - eddDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0) return 'before-edd';
      if (diffDays === 0) return 'day-of-edd';
      return 'after-edd';
    };

    // Function to check return and refund eligibility based on last mile hub status and EDD
    const checkReturnRefundEligibility = (): { 
      eligible: boolean; 
      reason: string; 
      guide: string;
      spiel?: string;
    } => {
      // Not in last mile hub - not eligible
      if (!isInLastMileHub) {
        return {
          eligible: false,
          reason: 'Parcel is not yet in the last mile hub',
          guide: 'Orders are only eligible for return and refund once they reach the last mile hub and meet specific delay criteria. Since the parcel is still in transit, we should continue monitoring and file an expedite request instead.',
          spiel: 'Your parcel is still in transit and has not reached the last mile hub yet. We can file an expedite request to help speed up the delivery process.'
        };
      }

      // In last mile hub - check EDD status
      if (eddStatus === 'after-edd') {
        return {
          eligible: true,
          reason: 'Parcel is in last mile hub and beyond EDD',
          guide: 'Since the parcel is already in the last mile hub and the estimated delivery date has passed, the customer is eligible for return and refund.',
          spiel: 'Good news po! Since your parcel is already in the last mile hub and beyond the estimated delivery date, your order is eligible for return and refund. Would you like me to assist you with filing a return request?'
        };
      }

      if (eddStatus === 'day-of-edd') {
        return {
          eligible: false,
          reason: 'Parcel is in last mile hub but it is only the day of EDD',
          guide: 'While the parcel is in the last mile hub, it is only the day of the estimated delivery date. Return and refund eligibility typically requires the parcel to be beyond the EDD. We should monitor for today and check if delivery occurs.',
          spiel: 'Your parcel is in the last mile hub and today is the estimated delivery date. Let us monitor the status for today and check if delivery occurs. If not delivered by end of day, we can then assess return and refund options.'
        };
      }

      // Before EDD
      return {
        eligible: false,
        reason: 'Parcel is in last mile hub but before EDD',
        guide: 'Even though the parcel is in the last mile hub, it is still before the estimated delivery date. Return and refund eligibility requires the order to be beyond the EDD. We should continue monitoring the delivery progress.',
        spiel: 'Your parcel is in the last mile hub and still before the estimated delivery date. We will continue monitoring the delivery progress. If delivery does not occur by the EDD, we can then discuss return and refund options.'
      };
    };

    const eddStatus = checkEDDStatus(estimatedDeliveryDate, currentDate);
    const returnRefundEligibility = checkReturnRefundEligibility();
    
    // Find matching or default spiel based on location
    const getExpediteSpiel = () => {
      // Try to find exact location match first
      let matchedLocation = spielData.expediteRootCause.find(
        item => item.location?.toLowerCase() === parcelLocation.toLowerCase()
      );
      
      // If no exact match, try partial match (e.g., "J & T Express" should match "J & T Express - Beyond EDD")
      if (!matchedLocation) {
        matchedLocation = spielData.expediteRootCause.find(
          item => parcelLocation.toLowerCase().includes(item.location?.toLowerCase() || '') ||
                  item.location?.toLowerCase().includes(parcelLocation.toLowerCase())
        );
      }
      
      let baseSpiel = '';
      
      if (matchedLocation) {
        switch (eddStatus) {
          case 'before-edd':
            baseSpiel = matchedLocation.beforeEDDSpiel || '';
            break;
          case 'day-of-edd':
            baseSpiel = matchedLocation.dayOfEDDSpiel || '';
            break;
          case 'after-edd':
            baseSpiel = matchedLocation.afterEDDSpiel || '';
            break;
          default:
            baseSpiel = matchedLocation.beforeEDDSpiel || '';
        }
        
        // Replace {LATEST UPDATE} placeholder with formatted latest update for matched locations
        if (latestUpdateDateTime) {
          try {
            const dateObj = new Date(latestUpdateDateTime);
            if (!isNaN(dateObj.getTime())) {
              const formattedUpdate = dateObj.toLocaleString('en-US', {
                month: '2-digit',
                day: '2-digit', 
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              });
              baseSpiel = baseSpiel.replace('{LATEST UPDATE}', formattedUpdate);
            } else {
              baseSpiel = baseSpiel.replace('{LATEST UPDATE}', latestUpdateDateTime);
            }
          } catch (e) {
            baseSpiel = baseSpiel.replace('{LATEST UPDATE}', latestUpdateDateTime);
          }
        } else {
          // If no latest update provided, remove the "as of {LATEST UPDATE}" part
          baseSpiel = baseSpiel.replace('as of {LATEST UPDATE} ', '');
        }
      } else if (parcelLocation) {
        // Generate dynamic spiel for custom location
        const timingText = eddStatus === 'before-edd' ? 'within' : eddStatus === 'day-of-edd' ? 'day of' : 'beyond';
        
        // Format latest update date/time if provided
        let formattedLatestUpdate = '';
        if (latestUpdateDateTime) {
          try {
            const dateObj = new Date(latestUpdateDateTime);
            if (!isNaN(dateObj.getTime())) {
              formattedLatestUpdate = dateObj.toLocaleString('en-US', {
                month: '2-digit',
                day: '2-digit', 
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              });
            } else {
              formattedLatestUpdate = latestUpdateDateTime;
            }
          } catch (e) {
            formattedLatestUpdate = latestUpdateDateTime;
          }
        }
        
        const latestUpdateText = formattedLatestUpdate ? `as of ${formattedLatestUpdate}, ` : '';
        baseSpiel = `As per checking your order po, ${latestUpdateText}your parcel is currently in ${parcelLocation} and ${timingText} Estimate Delivery Date {EDD DATE}.`;
      } else {
        // Default spiel if no location match
        const defaultSpiel = spielData.expediteRootCause[0];
        if (defaultSpiel) {
          switch (eddStatus) {
            case 'before-edd':
              baseSpiel = defaultSpiel.beforeEDDSpiel || '';
              break;
            case 'day-of-edd':
              baseSpiel = defaultSpiel.dayOfEDDSpiel || '';
              break;
            case 'after-edd':
              baseSpiel = defaultSpiel.afterEDDSpiel || '';
              break;
            default:
              baseSpiel = defaultSpiel.beforeEDDSpiel || '';
          }
          
          // Replace {LATEST UPDATE} placeholder with formatted latest update for default spiel
          if (latestUpdateDateTime) {
            try {
              const dateObj = new Date(latestUpdateDateTime);
              if (!isNaN(dateObj.getTime())) {
                const formattedUpdate = dateObj.toLocaleString('en-US', {
                  month: '2-digit',
                  day: '2-digit', 
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                });
                baseSpiel = baseSpiel.replace('{LATEST UPDATE}', formattedUpdate);
              } else {
                baseSpiel = baseSpiel.replace('{LATEST UPDATE}', latestUpdateDateTime);
              }
            } catch (e) {
              baseSpiel = baseSpiel.replace('{LATEST UPDATE}', latestUpdateDateTime);
            }
          } else {
            // If no latest update provided, remove the "as of {LATEST UPDATE}" part
            baseSpiel = baseSpiel.replace('as of {LATEST UPDATE} ', '');
          }
        }
      }
      
      // Replace {EDD DATE} placeholder with actual EDD
      if (estimatedDeliveryDate) {
        baseSpiel = baseSpiel.replace('{EDD DATE}', estimatedDeliveryDate);
      }
      
      return baseSpiel;
    };

    // Function to generate ticket text
    const generateTicketText = (): string => {
      if (!orderSN || !selectedExpediteReason) return '';
      
      // Determine the timing based on EDD status
      let timingText = '';
      if (eddStatus === 'before-edd') {
        timingText = 'within';
      } else if (eddStatus === 'day-of-edd') {
        timingText = 'day of';
      } else if (eddStatus === 'after-edd') {
        timingText = 'beyond';
      } else {
        timingText = 'within/day of/beyond';
      }
      
      const remarks = selectedExpediteReason;
      const summary = `Hi Team good day! Buyer wants to expedite since it is ${timingText} edd for his/her parcel. Thank you`;
      
      return `ORDER SN: ${orderSN}\nREMARKS: ${remarks}\nSUMMARY: ${summary}`;
    };

    const currentSpiel = getExpediteSpiel();
    const eddStatusLabel = eddStatus === 'before-edd' ? 'Before EDD' : eddStatus === 'day-of-edd' ? 'Day of EDD' : 'After EDD';
    const eddStatusColor = eddStatus === 'before-edd' ? 'green' : eddStatus === 'day-of-edd' ? 'orange' : 'red';

    return (
      <div className="space-y-3 sm:space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Left Panel - Main Inputs and Generated Spiel */}
          <div className="flex-1 space-y-3 sm:space-y-4">
            <Card size="small" className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <Space orientation="vertical" className="w-full" size="middle">
                <div>
                  <Text strong>Parcel Location:</Text>
                  <Input
                    placeholder="e.g., Iloilo DC, Manila Hub"
                    value={parcelLocation}
                    onChange={(e) => setParcelLocation(e.target.value)}
                    style={{ width: '100%', marginTop: 8 }}
                  />
                </div>
                <div>
                  <Text strong>Current Date:</Text>
                  <Input
                    placeholder="MM-DD-YYYY"
                    value={currentDate}
                    disabled
                    style={{ width: '100%', marginTop: 8 }}
                  />
                </div>
                <div>
                  <Text strong>Estimated Delivery Date (EDD):</Text>
                  <Input
                    placeholder="MM-DD-YYYY"
                    value={estimatedDeliveryDate}
                    onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
                    style={{ width: '100%', marginTop: 8 }}
                  />
                </div>
                <div>
                  <Text strong>Latest Update Date/Time:</Text>
                  <Input
                    placeholder="Enter or paste date/time (e.g., 08-23-2026 14:30)"
                    value={latestUpdateDateTime}
                    onChange={(e) => setLatestUpdateDateTime(e.target.value)}
                    style={{ width: '100%', marginTop: 8 }}
                  />
                </div>
                <div>
                  <Space>
                    <Text strong>In last mile hub?</Text>
                    <Checkbox
                      checked={isInLastMileHub}
                      onChange={(e) => setIsInLastMileHub(e.target.checked)}
                    />
                  </Space>
                </div>
                
                {estimatedDeliveryDate && currentDate && (
                  <div>
                    <Text strong>EDD Status: </Text>
                    <Tag color={eddStatusColor}>{eddStatusLabel}</Tag>
                  </div>
                )}
                {/* {estimatedDeliveryDate && currentDate && (
                  <div>
                    <Text strong>Return & Refund Eligibility: </Text>
                    <Tag color={returnRefundEligibility.eligible ? 'green' : 'red'}>
                      {returnRefundEligibility.eligible ? 'Eligible' : 'Not Eligible'}
                    </Tag>
                  </div>
                )} */}
              </Space>
            </Card>

            {currentSpiel && (
              <Card 
                title="💬 Generated Expedite Spiel" 
                className="shadow-sm hover:shadow-md transition-shadow"
                extra={
                  <Tag color={eddStatusColor}>{eddStatusLabel}</Tag>
                }
              >
                <Space className="w-full justify-between">
                  <Paragraph ellipsis={{ rows: 4, expandable: true }} className="mb-0 flex-1 text-gray-700 dark:text-gray-300">
                    {currentSpiel}
                  </Paragraph>
                  <Tooltip title="Copy spiel">
                    <Button
                      type="text"
                      icon={<CopyOutlined />}
                      onClick={() => copyToClipboard(currentSpiel)}
                    />
                  </Tooltip>
                </Space>
              </Card>
            )}
          </div>

          {/* Right Panel - Ticket Generation */}
          <div className="lg:w-96 space-y-3 sm:space-y-4">
            <Card 
              title="🎫 Generate Ticket" 
              className="shadow-sm hover:shadow-md transition-shadow bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800"
            >
              <Space orientation="vertical" className="w-full" size="middle">
                <div>
                  <Text strong>Order SN:</Text>
                  <Input
                    placeholder="Enter Order SN"
                    value={orderSN}
                    onChange={(e) => setOrderSN(e.target.value)}
                    style={{ width: '100%', marginTop: 8 }}
                  />
                </div>
                <div>
                  <Text strong>Expedite Delivery Reason:</Text>
                  <Select
                    placeholder="Select a reason"
                    value={selectedExpediteReason}
                    onChange={(value) => setSelectedExpediteReason(value)}
                    style={{ width: '100%', marginTop: 8 }}
                    options={[
                      { label: 'Before EDD with no movement for 3-7 days', value: 'Before EDD with no movement for 3-7 days' },
                      { label: 'Before EDD with no movement for 8 days or more', value: 'Before EDD with no movement for 8 days or more' },
                      { label: 'Before EDD ≥24 hours in LM hub', value: 'Before EDD ≥24 hours in LM hub' },
                      { label: '1 day before EDD but not yet in LM hub', value: '1 day before EDD but not yet in LM hub' },
                      { label: 'Day of EDD but not yet out for delivery', value: 'Day of EDD but not yet out for delivery' },
                      { label: 'After EDD not yet at LM hub but buyer is willing to wait', value: 'After EDD not yet at LM hub but buyer is willing to wait' },
                      { label: 'After EDD with no movement for 5 days or more', value: 'After EDD with no movement for 5 days or more' },
                      { label: 'Out for delivery beyond 8PM', value: 'Out for delivery beyond 8PM' },
                      { label: 'Misrouted order status updates', value: 'Misrouted order status updates' }
                    ]}
                  />
                </div>

                {orderSN && selectedExpediteReason && (
                  <div className="mt-4">
                    <Divider className="my-2" />
                    <Text strong className="block mb-2">Generated Ticket:</Text>
                    <pre className="mb-2 whitespace-pre-wrap font-sans text-sm bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700">
                      {generateTicketText()}
                    </pre>
                    <Tooltip title="Copy ticket">
                      <Button
                        type="primary"
                        icon={<CopyOutlined />}
                        onClick={() => copyToClipboard(generateTicketText())}
                        className="w-full"
                      >
                        Copy Ticket
                      </Button>
                    </Tooltip>
                  </div>
                )}
              </Space>
            </Card>
          </div>
        </div>

        {estimatedDeliveryDate && currentDate && returnRefundEligibility.eligible && (
          <Card 
            title="🔄 Return & Refund Spiel" 
            className="shadow-sm hover:shadow-md transition-shadow bg-green-50 dark:bg-green-900"
            extra={
              <Tag color="green">Eligible</Tag>
            }
          >
            <Space orientation="vertical" className="w-full" size="small">
              <Text strong>Eligibility Reason: {returnRefundEligibility.reason}</Text>
              <Paragraph className="mb-0 text-gray-700 dark:text-gray-300">
                {returnRefundEligibility.guide}
              </Paragraph>
              {returnRefundEligibility.spiel && (
                <Space className="w-full justify-between">
                  <Paragraph ellipsis={{ rows: 2, expandable: true }} className="mb-0 flex-1 text-gray-700 dark:text-gray-300">
                    {returnRefundEligibility.spiel}
                  </Paragraph>
                  <Tooltip title="Copy spiel">
                    <Button
                      type="text"
                      icon={<CopyOutlined />}
                      onClick={() => copyToClipboard(returnRefundEligibility.spiel || '')}
                    />
                  </Tooltip>
                </Space>
              )}
            </Space>
          </Card>
        )}

        {/* {estimatedDeliveryDate && currentDate && !returnRefundEligibility.eligible && (
          <Card 
            title="ℹ️ Return & Refund Information" 
            className="shadow-sm hover:shadow-md transition-shadow bg-red-50 dark:bg-red-900"
            extra={
              <Tag color="red">Not Eligible</Tag>
            }
          >
            <Space orientation="vertical" className="w-full" size="small">
              <Text strong>Eligibility Reason: {returnRefundEligibility.reason}</Text>
              <Paragraph className="mb-0 text-gray-700 dark:text-gray-300">
                {returnRefundEligibility.guide}
              </Paragraph>
              {returnRefundEligibility.spiel && (
                <Space className="w-full justify-between">
                  <Paragraph ellipsis={{ rows: 2, expandable: true }} className="mb-0 flex-1 text-gray-700 dark:text-gray-300">
                    {returnRefundEligibility.spiel}
                  </Paragraph>
                  <Tooltip title="Copy spiel">
                    <Button
                      type="text"
                      icon={<CopyOutlined />}
                      onClick={() => copyToClipboard(returnRefundEligibility.spiel || '')}
                    />
                  </Tooltip>
                </Space>
              )}
            </Space>
          </Card>
        )} */}

       
      </div>
    );
  };

  const renderEDRCases = () => {
    if (!spielData.edrCases || spielData.edrCases.length === 0) {
      return (
        <Card className="text-center">
          <Text type="secondary">No EDR cases available.</Text>
        </Card>
      );
    }

    return (
      <div className="space-y-4 sm:space-y-6">
        <Card title="EDR Cases - Expedite Delivery Request" className="shadow-sm">
          <Space orientation="vertical" className="w-full" size="large">
            {spielData.edrCases.map((edrCase, index) => (
              <Card
                key={index}
                size="small"
                className="bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800"
                title={`EDR Case ${index + 1}`}
              >
                <Space orientation="vertical" className="w-full" size="small">
                  {edrCase.beforeEDD && (
                    <div>
                      <Text strong className="text-green-600 dark:text-green-400">Before EDD: </Text>
                      <Tag color="green">{edrCase.beforeEDD}</Tag>
                    </div>
                  )}
                  {edrCase.dayOfEDD && (
                    <div>
                      <Text strong className="text-orange-600 dark:text-orange-400">Day of EDD: </Text>
                      <Tag color="orange">{edrCase.dayOfEDD}</Tag>
                    </div>
                  )}
                </Space>
              </Card>
            ))}
          </Space>
        </Card>
      </div>
    );
  };

  const renderArticles = () => {
    return (
      <div className="space-y-4">
        <Card title="RR Articles Reference">
          <Space wrap>
            {spielData.rrArticles.map((article, index) => (
              <Tag key={index} color="purple" className="text-base px-3 py-1">
                #{article}
              </Tag>
            ))}
          </Space>
        </Card>
      </div>
    );
  };

  const renderReturnRefundRootCause = () => {
    if (!spielData.returnRefundRootCause || spielData.returnRefundRootCause.length === 0) {
      return (
        <Card className="text-center">
          <Text type="secondary">No Return/Refund Root Cause data available.</Text>
        </Card>
      );
    }

    return (
      <div>
        <Tabs
          activeKey={returnRefundSubTab}
          onChange={(key) => setReturnRefundSubTab(key as 'main' | 'payment' | 'status')}
          items={[
            {
              key: 'main',
              label: 'Main Spiel',
              children: (
                <div>
                  <div className="space-y-3 sm:space-y-4">
                    {(() => {
                      const startIndex = (mainSpielCurrentPage - 1) * mainSpielItemsPerPage;
                      const endIndex = startIndex + mainSpielItemsPerPage;
                      const currentItems = spielData.returnRefundRootCause.slice(startIndex, endIndex);
                      
                      return currentItems.map((item, index) => (
                        <Card
                          key={startIndex + index}
                          title={item.shopeePayNotActivated || `Item ${startIndex + index + 1}`}
                          className="shadow-sm hover:shadow-md transition-shadow"
                        >
                          <Space orientation="vertical" className="w-full" size="small">
                            {item.rootCause && (
                              <div>
                                <Text strong className="text-red-600 dark:text-red-400">Root Cause: </Text>
                                <Text className="text-gray-700 dark:text-gray-300">{item.rootCause}</Text>
                              </div>
                            )}
                            {item.spiel && (
                              <Card size="small" className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800" title="💬 Spiel">
                                <Space className="w-full justify-between">
                                  <Paragraph ellipsis={{ rows: 3, expandable: true }} className="mb-0 flex-1 text-gray-700 dark:text-gray-300">
                                    {item.spiel}
                                  </Paragraph>
                                  <Tooltip title="Copy spiel">
                                    <Button
                                      type="text"
                                      icon={<CopyOutlined />}
                                      onClick={() => copyToClipboard(item.spiel || '')}
                                    />
                                  </Tooltip>
                                </Space>
                              </Card>
                            )}
                          </Space>
                        </Card>
                      ));
                    })()}
                  </div>
                  
                  {spielData.returnRefundRootCause.length > mainSpielItemsPerPage && (
                    <div className="flex justify-center mt-6">
                      <Pagination
                        current={mainSpielCurrentPage}
                        total={spielData.returnRefundRootCause.length}
                        pageSize={mainSpielItemsPerPage}
                        onChange={(page) => setMainSpielCurrentPage(page)}
                        showSizeChanger={false}
                      />
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: 'payment',
              label: 'Payment Method',
              children: (
                <div className="space-y-4">
                  <Card className="shadow-sm">
                    <Space orientation="vertical" className="w-full" size="large">
                      <div>
                        <Text strong className="text-green-600 dark:text-green-400 text-lg">Select Payment Method: </Text>
                        <Select
                          placeholder="Select payment method"
                          style={{ width: '100%', marginTop: 8 }}
                          value={selectedPaymentMethod}
                          onChange={(value) => {
                            setSelectedPaymentMethod(value);
                          }}
                        >
                          <Select.Option value="Cash-on-delivery (COD)">Cash-on-delivery (COD)</Select.Option>
                          <Select.Option value="Credit Card/Debit Card">Credit Card/Debit Card</Select.Option>
                          <Select.Option value="ShopeePay">ShopeePay</Select.Option>
                          <Select.Option value="SeaBank">SeaBank</Select.Option>
                          <Select.Option value="SPayLater">SPayLater</Select.Option>
                          <Select.Option value="Other Payment">Other Payment</Select.Option>
                        </Select>
                      </div>
                      
                      {selectedPaymentMethod && (() => {
                        let refundSpiel = '';
                        
                        // Define refund spiels for each payment method
                        const refundSpiels: Record<string, string> = {
                          'Cash-on-delivery (COD)': 'refund will be credited to your ShopeePay account within 24 to 48 hours for regular refunds, and 4 to 7 business days for partial refunds.',
                          'Credit Card/Debit Card': 'refund will be credited to the card used within 5 to 45 business days, depending on the billing cycle of your card.',
                          'ShopeePay': 'refund will be credited to your ShopeePay account within 24 to 48 hours for regular refunds, and 4 to 7 business days for partial refunds.',
                          'SeaBank': 'refund will be credited to your SeaBank account within 24 to 48 hours for regular refunds, and 4 to 7 business days for partial refunds.',
                          'SPayLater': 'refund would be directly credited to your SPayLater wallet after processing. For full amount refunds, it will be reflected on your SPayLater wallet and the adjustment/s will be reflected on your future billings.',
                          'Other Payment': 'refund will be credited to the card used within 5 to 45 business days, depending on the billing cycle of your card.'
                        };
                        
                        refundSpiel = refundSpiels[selectedPaymentMethod] || '';
                        
                        return refundSpiel ? (
                          <Card className="bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800" title="⏱️ Generated Refund Spiel">
                            <Space className="w-full justify-between">
                              <Paragraph ellipsis={{ rows: 5, expandable: true }} className="mb-0 flex-1 text-base text-gray-700 dark:text-gray-300">
                                {refundSpiel}
                              </Paragraph>
                              <Tooltip title="Copy refund spiel">
                                <Button
                                  type="primary"
                                  icon={<CopyOutlined />}
                                  onClick={() => copyToClipboard(refundSpiel)}
                                >
                                  Copy
                                </Button>
                              </Tooltip>
                            </Space>
                          </Card>
                        ) : null;
                      })()}
                    </Space>
                  </Card>
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Return Status',
              children: (
                <div className="space-y-4">
                  <Card className="shadow-sm">
                    <Space orientation="vertical" className="w-full" size="large">
                      <div>
                        <Text strong className="text-blue-600 dark:text-blue-400 text-lg">Select Return Status: </Text>
                        <Select
                          placeholder="Select return status"
                          style={{ width: '100%', marginTop: 8 }}
                          value={selectedReturnStatus}
                          onChange={(value) => {
                            setSelectedReturnStatus(value);
                          }}
                        >
                          <Select.Option value="Processed">Processed</Select.Option>
                          <Select.Option value="Requested">Requested</Select.Option>
                          <Select.Option value="Judging">Judging</Select.Option>
                          <Select.Option value="Accepted">Accepted</Select.Option>
                          <Select.Option value="Closed">Closed</Select.Option>
                        </Select>
                      </div>
                      
                      <div>
                        <Text strong className="text-purple-600 dark:text-purple-400 text-lg">Latest Update Date/Time: </Text>
                        <Input
                          placeholder="Enter or paste date/time (e.g., 08-23-2026 or 08-23-2026 14:30)"
                          style={{ width: '100%', marginTop: 8 }}
                          value={returnRequestDate}
                          onChange={(e) => {
                            setReturnRequestDate(e.target.value);
                          }}
                        />
                      </div>
                      
                      {selectedReturnStatus && returnRequestDate && (() => {
                        // Format the date/time to readable format
                        let formattedDate = returnRequestDate;
                        try {
                          const dateObj = new Date(returnRequestDate);
                          if (!isNaN(dateObj.getTime())) {
                            formattedDate = dateObj.toLocaleString('en-US', {
                              month: '2-digit',
                              day: '2-digit', 
                              year: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            });
                          }
                        } catch (e) {
                          // If parsing fails, use the original input
                        }
                        
                        const statusSpiel = `Upon checking your return/refund request on our system, as of ${formattedDate}, the status of your request is currently ${selectedReturnStatus}.`;
                        
                        const recommendedSpiels: Record<string, string[]> = {
                          'Requested': [
                            'For now po, since you requested in today, your request will be reviewed by our Return/Refund Team within 24 to 48 hours. Possible na mas maaga pa sa given time.',
                            'For more information on the status of your refund request, you may check our Help Center Article: https://help.shopee.ph/portal/4/article/81241.'
                          ],
                          'Processed': [
                            'Your return/refund request has been processed. Please wait for further updates from our team.',
                            'We can see here that your return is accepted. We are awaiting your submission of order return details. Please ensure that return details are submitted po within 5 days to avoid cancellation of your request.'
                          ],
                          'Judging': [
                            'Your return/refund request is currently under review by our team. We will update you once a decision has been made.'
                          ],
                          'Accepted': [
                            'Your return/refund request has been accepted. The refund process will be initiated shortly.'
                          ],
                          'Closed': [
                            'Your return/refund request has been closed. If you have any further concerns, please let us know.'
                          ]
                        };
                        
                        const statusSpiels = recommendedSpiels[selectedReturnStatus] || [];
                        
                        return (
                          <Space orientation="vertical" className="w-full" size="middle">
                            <Card className="bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800" title="📋 Generated Status Spiel">
                              <Space className="w-full justify-between">
                                <Paragraph ellipsis={{ rows: 5, expandable: true }} className="mb-0 flex-1 text-base text-gray-700 dark:text-gray-300">
                                  {statusSpiel}
                                </Paragraph>
                                <Tooltip title="Copy status spiel">
                                  <Button
                                    type="primary"
                                    icon={<CopyOutlined />}
                                    onClick={() => copyToClipboard(statusSpiel)}
                                  >
                                    Copy
                                  </Button>
                                </Tooltip>
                              </Space>
                            </Card>
                            
                            {statusSpiels.length > 0 && (
                              <Card className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800" title="💡 Recommended Spiels">
                                <Space orientation="vertical" className="w-full" size="small">
                                  {statusSpiels.map((spiel, index) => (
                                    <Card key={index} size="small" className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                                      <Space className="w-full justify-between">
                                        <Paragraph ellipsis={{ rows: 3, expandable: true }} className="mb-0 flex-1 text-base text-gray-700 dark:text-gray-300">
                                          {spiel}
                                        </Paragraph>
                                        <Tooltip title="Copy spiel">
                                          <Button
                                            type="text"
                                            icon={<CopyOutlined />}
                                            onClick={() => copyToClipboard(spiel)}
                                          />
                                        </Tooltip>
                                      </Space>
                                    </Card>
                                  ))}
                                </Space>
                              </Card>
                            )}
                          </Space>
                        );
                      })()}
                    </Space>
                  </Card>
                </div>
              ),
            },
          ]}
        />
      </div>
    );
  };

  const renderRootCauseSpiels = () => {
    if (!spielData.rootCauseSpiels || spielData.rootCauseSpiels.length === 0) {
      return (
        <Card className="text-center">
          <Text type="secondary">No Root Cause Spiels data available.</Text>
        </Card>
      );
    }

    return (
      <div className="space-y-3 sm:space-y-4">
        {spielData.rootCauseSpiels.map((item, index) => (
          <Card
            key={index}
            title={item.category || `Spiel ${index + 1}`}
            className="shadow-sm hover:shadow-md transition-shadow"
          >
            <Space orientation="vertical" className="w-full" size="small">
              {item.apologySpiel && (
                <Card size="small" className="bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800" title="🙏 Apology Spiel">
                  <Space className="w-full justify-between">
                    <Paragraph ellipsis={{ rows: 2, expandable: true }} className="mb-0 flex-1 text-gray-700 dark:text-gray-300">
                      {item.apologySpiel}
                    </Paragraph>
                    <Tooltip title="Copy apology">
                      <Button
                        type="text"
                        icon={<CopyOutlined />}
                        onClick={() => copyToClipboard(item.apologySpiel || '')}
                      />
                    </Tooltip>
                  </Space>
                </Card>
              )}
              {item.empathySpiel && (
                <Card size="small" className="bg-purple-50 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800" title="💜 Empathy Spiel">
                  <Space className="w-full justify-between">
                    <Paragraph ellipsis={{ rows: 2, expandable: true }} className="mb-0 flex-1 text-gray-700 dark:text-gray-300">
                      {item.empathySpiel}
                    </Paragraph>
                    <Tooltip title="Copy empathy">
                      <Button
                        type="text"
                        icon={<CopyOutlined />}
                        onClick={() => copyToClipboard(item.empathySpiel || '')}
                      />
                    </Tooltip>
                  </Space>
                </Card>
              )}
              {item.courierInfo && (
                <div>
                  <Text strong className="text-blue-600 dark:text-blue-400">Courier Info: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.courierInfo}</Text>
                </div>
              )}
              {item.deliverySchedule && (
                <div>
                  <Text strong className="text-green-600 dark:text-green-400">Delivery Schedule: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.deliverySchedule}</Text>
                </div>
              )}
              {item.helpCenterLink && (
                <Tag color="blue">{item.helpCenterLink}</Tag>
              )}
              {item.helpCenterArticle && (
                <div>
                  <Text strong className="text-orange-600 dark:text-orange-400">Help Center: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.helpCenterArticle}</Text>
                </div>
              )}
            </Space>
          </Card>
        ))}
      </div>
    );
  };

  const renderLogisticsRootCause = () => {
    if (!spielData.logisticsRootCause || spielData.logisticsRootCause.length === 0) {
      return (
        <Card className="text-center">
          <Text type="secondary">No Logistics Root Cause data available.</Text>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {spielData.logisticsRootCause.map((item, index) => (
          <Card
            key={index}
            title={item.title || `Logistics ${index + 1}`}
            className="shadow-sm hover:shadow-md transition-shadow"
          >
            <Space orientation="vertical" className="w-full" size="small">
              {item.spiel && (
                <Card size="small" className="bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800" title="💬 Spiel">
                  <Space className="w-full justify-between">
                    <Paragraph ellipsis={{ rows: 3, expandable: true }} className="mb-0 flex-1">
                      {item.spiel}
                    </Paragraph>
                    <Tooltip title="Copy spiel">
                      <Button
                        type="text"
                        icon={<CopyOutlined />}
                        onClick={() => copyToClipboard(item.spiel || '')}
                      />
                    </Tooltip>
                  </Space>
                </Card>
              )}
              {item.scenario && (
                <div>
                  <Text strong className="text-red-600 dark:text-red-400">Scenario: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.scenario}</Text>
                </div>
              )}
              {item.caseToProcess && (
                <div>
                  <Text strong className="text-blue-600 dark:text-blue-400">Case to Process: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.caseToProcess}</Text>
                </div>
              )}
              {item.issue && (
                <div>
                  <Text strong className="text-orange-600 dark:text-orange-400">Issue: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.issue}</Text>
                </div>
              )}
              {item.additionalInfo && (
                <div>
                  <Text strong className="text-gray-600 dark:text-gray-400">Additional Info: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.additionalInfo}</Text>
                </div>
              )}
            </Space>
          </Card>
        ))}
      </div>
    );
  };

  const renderGeneralRootCause = () => {
    if (!spielData.generalRootCause || spielData.generalRootCause.length === 0) {
      return (
        <Card className="text-center">
          <Text type="secondary">No General Root Cause data available.</Text>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {spielData.generalRootCause.map((item, index) => (
          <Card
            key={index}
            title={item.title || `General ${index + 1}`}
            className="shadow-sm hover:shadow-md transition-shadow"
          >
            <Space orientation="vertical" className="w-full" size="small">
              {item.description && (
                <Card size="small" className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700" title="📝 Description">
                  <Space className="w-full justify-between">
                    <Paragraph ellipsis={{ rows: 3, expandable: true }} className="mb-0 flex-1">
                      {item.description}
                    </Paragraph>
                    <Tooltip title="Copy description">
                      <Button
                        type="text"
                        icon={<CopyOutlined />}
                        onClick={() => copyToClipboard(item.description || '')}
                      />
                    </Tooltip>
                  </Space>
                </Card>
              )}
              {item.helpCenterLink && (
                <div>
                  <Text strong className="text-blue-600 dark:text-blue-400">Help Center Link: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.helpCenterLink}</Text>
                </div>
              )}
              {item.additionalInfo && (
                <div>
                  <Text strong className="text-orange-600">Additional Info: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.additionalInfo}</Text>
                </div>
              )}
            </Space>
          </Card>
        ))}
      </div>
    );
  };

  const renderOrderCancel = () => {
    if (!spielData.orderCancel || spielData.orderCancel.length === 0) {
      return (
        <Card className="text-center">
          <Text type="secondary">No Order Cancellation data available.</Text>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {spielData.orderCancel.map((item, index) => (
          <Card
            key={index}
            title={item.scenario || `Cancel ${index + 1}`}
            className="shadow-sm hover:shadow-md transition-shadow"
          >
            <Space orientation="vertical" className="w-full" size="small">
              {item.condition && (
                <div>
                  <Text strong className="text-red-600 dark:text-red-400">Condition: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.condition}</Text>
                </div>
              )}
              {item.spiel && (
                <Card size="small" className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800" title="💬 Spiel">
                  <Space className="w-full justify-between">
                    <Paragraph ellipsis={{ rows: 3, expandable: true }} className="mb-0 flex-1">
                      {item.spiel}
                    </Paragraph>
                    <Tooltip title="Copy spiel">
                      <Button
                        type="text"
                        icon={<CopyOutlined />}
                        onClick={() => copyToClipboard(item.spiel || '')}
                      />
                    </Tooltip>
                  </Space>
                </Card>
              )}
              {item.procedure && (
                <div>
                  <Text strong className="text-green-600 dark:text-green-400">Procedure: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.procedure}</Text>
                </div>
              )}
              {item.eligibility && (
                <Tag color={item.eligibility === 'Eligible' ? 'green' : 'red'}>{item.eligibility}</Tag>
              )}
              {item.refundInfo && (
                <div>
                  <Text strong className="text-orange-600 dark:text-orange-400">Refund Info: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.refundInfo}</Text>
                </div>
              )}
            </Space>
          </Card>
        ))}
      </div>
    );
  };

  const renderLogisticsSchedule = () => {
    if (!spielData.logisticsSchedule || spielData.logisticsSchedule.length === 0) {
      return (
        <Card className="text-center">
          <Text type="secondary">No Logistics Schedule data available.</Text>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {spielData.logisticsSchedule.map((item, index) => (
          <Card
            key={index}
            title={item.courier || `Schedule ${index + 1}`}
            className="shadow-sm hover:shadow-md transition-shadow"
          >
            <Space orientation="vertical" className="w-full" size="small">
              {item.spiel && (
                <Card size="small" className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800" title="💬 Spiel">
                  <Space className="w-full justify-between">
                    <Paragraph ellipsis={{ rows: 3, expandable: true }} className="mb-0 flex-1">
                      {item.spiel}
                    </Paragraph>
                    <Tooltip title="Copy spiel">
                      <Button
                        type="text"
                        icon={<CopyOutlined />}
                        onClick={() => copyToClipboard(item.spiel || '')}
                      />
                    </Tooltip>
                  </Space>
                </Card>
              )}
              {item.helpCenterLink && (
                <Tag color="blue">{item.helpCenterLink}</Tag>
              )}
              {item.helpCenterArticle && (
                <div>
                  <Text strong className="text-orange-600 dark:text-orange-400">Help Center: </Text>
                  <Text className="text-gray-700 dark:text-gray-300">{item.helpCenterArticle}</Text>
                </div>
              )}
            </Space>
          </Card>
        ))}
      </div>
    );
  };

  const renderOutForDelivery = () => {
    if (!spielData.outForDelivery || spielData.outForDelivery.length === 0) {
      return (
        <Card className="text-center">
          <Text type="secondary">No Out For Delivery data available.</Text>
        </Card>
      );
    }

    // Get unique couriers for filter
    const couriers = ['all', ...new Set(spielData.outForDelivery.map(item => item.courier).filter(Boolean))];
    
    // Filter by selected courier
    const filteredDeliveries = selectedCourier === 'all' 
      ? spielData.outForDelivery 
      : spielData.outForDelivery.filter(item => item.courier === selectedCourier);

    // Function to replace date in spiel
    const replaceDateInSpiel = (spiel: string, date: string) => {
      if (!date) return spiel;
      // Replace date pattern like "10-06-2025" with the input date
      return spiel.replace(/\d{2}-\d{2}-\d{4}/, date);
    };

    // Function to check EDD status
    const checkEDDStatus = (edd: string): 'before-edd' | 'day-of-edd' | 'after-edd' => {
      if (!edd || !currentDate) return 'before-edd';
      
      const eddDate = new Date(edd);
      const todayDate = new Date(currentDate);
      
      // Reset time to compare dates only
      eddDate.setHours(0, 0, 0, 0);
      todayDate.setHours(0, 0, 0, 0);
      
      const diffTime = todayDate.getTime() - eddDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0) return 'before-edd';
      if (diffDays === 0) return 'day-of-edd';
      return 'after-edd';
    };

    const eddStatus = estimatedDeliveryDate ? checkEDDStatus(estimatedDeliveryDate) : 'before-edd';
    const eddStatusLabel = eddStatus === 'before-edd' ? 'Within EDD' : eddStatus === 'day-of-edd' ? 'Day of EDD' : 'Beyond EDD';
    const eddStatusColor = eddStatus === 'before-edd' ? 'green' : eddStatus === 'day-of-edd' ? 'orange' : 'red';

    return (
      <div className="space-y-3 sm:space-y-4">
        <Card size="small" className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <Space>
            <Text strong>Filter by Courier:</Text>
            <Select
              value={selectedCourier}
              onChange={setSelectedCourier}
              style={{ width: 200 }}
              options={couriers.map(courier => ({
                label: courier === 'all' ? 'All Couriers' : courier,
                value: courier
              }))}
            />
            <Divider orientation="vertical" />
            <Text strong>Estimated Delivery Date:</Text>
            <Input
              placeholder="MM-DD-YYYY"
              value={estimatedDeliveryDate}
              onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
              style={{ width: 150 }}
            />
            {estimatedDeliveryDate && (
              <>
                <Divider orientation="vertical" />
                <Text strong>EDD Status: </Text>
                <Tag color={eddStatusColor}>{eddStatusLabel}</Tag>
              </>
            )}
          </Space>
        </Card>
        
        {filteredDeliveries.map((item, index) => {
          const modifiedSpiel = item.spiel ? replaceDateInSpiel(item.spiel, estimatedDeliveryDate) : item.spiel;
          
          return (
            <Card
              key={index}
              title={item.courier || `Delivery ${index + 1}`}
              className="shadow-sm hover:shadow-md transition-shadow border-gray-200 dark:border-gray-700"
              extra={estimatedDeliveryDate && <Tag color={eddStatusColor}>{eddStatusLabel}</Tag>}
            >
              <Space orientation="vertical" className="w-full" size="small">
                {modifiedSpiel && (
                  <Card size="small" className="bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800" title="💬 Spiel">
                    <Space className="w-full justify-between">
                      <Paragraph ellipsis={{ rows: 3, expandable: true }} className="mb-0 flex-1">
                        {modifiedSpiel}
                      </Paragraph>
                      <Tooltip title="Copy spiel">
                        <Button
                          type="text"
                          icon={<CopyOutlined />}
                          onClick={() => copyToClipboard(modifiedSpiel || '')}
                        />
                      </Tooltip>
                    </Space>
                  </Card>
                )}
                {item.deliverySchedule && (
                  <div>
                    <Text strong className="text-green-600 dark:text-green-400">Delivery Schedule: </Text>
                    <Text className="text-gray-700 dark:text-gray-300">{item.deliverySchedule}</Text>
                  </div>
                )}
                {item.additionalInfo && (
                  <div>
                    <Text strong className="text-gray-600 dark:text-gray-400">Additional Info: </Text>
                    <Text className="text-gray-700 dark:text-gray-300">{item.additionalInfo}</Text>
                  </div>
                )}
              </Space>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderFavorites = () => {
    const favoriteQuickSpiels = spielData.quickSpiels.filter((_, index) => 
      favorites.has(`quick-${spielData.quickSpiels[index].category}-${index}`)
    );
    const favoriteDeliveryScenarios = spielData.deliveryScenarios.filter((_, index) => 
      favorites.has(`delivery-${index}`)
    );

    return (
      <div className="space-y-6">
        {favoriteQuickSpiels.length > 0 && (
          <Card title="Favorite Quick Spiels" extra={<Badge count={favoriteQuickSpiels.length} />}>
            <Space orientation="vertical" className="w-full" size="middle">
              {favoriteQuickSpiels.map((spiel, index) => {
                const originalIndex = spielData.quickSpiels.indexOf(spiel);
                const spielId = `quick-${spiel.category}-${originalIndex}`;
                return (
                  <Card
                    key={index}
                    size="small"
                    className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    extra={
                      <Space>
                        <Button
                          type="text"
                          icon={<StarFilled className="text-yellow-500" />}
                          onClick={() => toggleFavorite(spielId)}
                        />
                        <Button
                          type="text"
                          icon={<CopyOutlined />}
                          onClick={() => copyToClipboard(spiel.text)}
                        />
                      </Space>
                    }
                  >
                    <Text strong className="block mb-1">{spiel.category}</Text>
                    <Paragraph ellipsis={{ rows: 2, expandable: true }} className="mb-0">
                      {spiel.text}
                    </Paragraph>
                  </Card>
                );
              })}
            </Space>
          </Card>
        )}
        {favoriteDeliveryScenarios.length > 0 && (
          <Card title="Favorite Delivery Scenarios" extra={<Badge count={favoriteDeliveryScenarios.length} />}>
            <Space orientation="vertical" className="w-full" size="middle">
              {favoriteDeliveryScenarios.map((scenario, index) => {
                const originalIndex = spielData.deliveryScenarios.indexOf(scenario);
                const spielId = `delivery-${originalIndex}`;
                return (
                  <Card
                    key={index}
                    size="small"
                    title={scenario.scenario || `Scenario ${index + 1}`}
                    extra={
                      <Space>
                        <Button
                          type="text"
                          icon={<StarFilled className="text-yellow-500" />}
                          onClick={() => toggleFavorite(spielId)}
                        />
                      </Space>
                    }
                  >
                    {scenario.acknowledgement && (
                      <Paragraph ellipsis={{ rows: 2, expandable: true }} className="mb-0">
                        {scenario.acknowledgement}
                      </Paragraph>
                    )}
                  </Card>
                );
              })}
            </Space>
          </Card>
        )}
        {favoriteQuickSpiels.length === 0 && favoriteDeliveryScenarios.length === 0 && (
          <Card className="text-center">
            <Text type="secondary">No favorites yet. Click the star icon to add spiels to your favorites!</Text>
          </Card>
        )}
      </div>
    );
  };

  const contentMap: Record<SpielCategory, () => React.ReactNode> = {
    quick: renderQuickSpiels,
    delivery: renderDeliveryScenarios,
    expedite: renderExpediteProcess,
    expediterootcause: renderExpediteRootCause,
    edr: renderEDRCases,
    articles: renderArticles,
    returnrefund: renderReturnRefundRootCause,
    rootcause: renderRootCauseSpiels,
    logistics: renderLogisticsRootCause,
    logisticsschedule: renderLogisticsSchedule,
    outfordelivery: renderOutForDelivery,
    general: renderGeneralRootCause,
    ordercancel: renderOrderCancel,
    favorites: renderFavorites,
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#EE4D2D',
          colorPrimaryHover: '#d03e1f',
          borderRadius: 6,
        },
        algorithm: isDarkMode ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
      }}
    >
      <Layout className="min-h-screen">
        <Header className="bg-white dark:bg-gray-900 shadow-sm px-4 sm:px-6 lg:px-8 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <Button
                type="text"
                icon={<MenuOutlined />}
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              />
              {/* <div className="flex items-center gap-2">
                <BookOutlined className="text-xl text-orange-500" />
                <span className="text-lg font-semibold text-gray-900 dark:text-white hidden sm:block">Spiels Guide</span>
              </div> */}
            </div>
            <div className="hidden md:block flex-1 max-w-md mx-4 sm:mx-8">
              <Input
                placeholder="Search spiels..."
                prefix={<SearchOutlined />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                allowClear
                size="large"
                className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
              />
            </div>
          </div>
        </Header>

        <Layout className="max-w-7xl mx-auto w-full flex-1">
          <Sider
            width={240}
            className="hidden lg:block bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800"
            theme={isDarkMode ? 'dark' : 'light'}
          >
            <div className="p-4">
              <Menu
                mode="inline"
                selectedKeys={[selectedCategory]}
                items={menuItems}
                onClick={({ key }) => setSelectedCategory(key as SpielCategory)}
                className="border-r-0"
                style={{ background: 'transparent' }}
              />
            </div>
          </Sider>

          <Content className="p-4 sm:p-6 lg:p-8 bg-white dark:bg-gray-900 min-h-screen">
            <div className="md:hidden mb-6">
              <Input
                placeholder="Search spiels..."
                prefix={<SearchOutlined />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                allowClear
                size="large"
                className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
              />
            </div>

            {contentMap[selectedCategory]()}
          </Content>
        </Layout>

        <Drawer
          title={<span className="text-lg font-semibold">Navigation</span>}
          placement="left"
          onClose={() => setDrawerOpen(false)}
          open={drawerOpen}
          className="lg:hidden"
          styles={{
            body: { padding: 0 }
          }}
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedCategory]}
            items={menuItems}
            onClick={({ key }) => {
              setSelectedCategory(key as SpielCategory);
              setDrawerOpen(false);
            }}
            className="border-r-0"
          />
        </Drawer>
      </Layout>
    </ConfigProvider>
  );
}
