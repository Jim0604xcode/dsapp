// TODO: Remove this file after MVP finish 80&
/* eslint-disable */
import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AnimatedHeaderFlatList from './AnimatedHeaderFlatList';

const ExampleScreen = () => {
  const [data, setData] = useState(
    Array.from({ length: 50 }, (_, i) => ({ id: i, title: `Item ${i}` })),
  );

  const Header = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>Instagram Style Header</Text>
    </View>
  );

  const Filter = () => (
    <View style={styles.filter}>
      <Text style={styles.filterText}>Filters</Text>
      <View style={styles.filterOptions}>
        <Text style={styles.filterOption}>All</Text>
        <Text style={styles.filterOption}>Popular</Text>
        <Text style={styles.filterOption}>Recent</Text>
      </View>
    </View>
  );

  const handleRefresh = async () => {
    // Simulate a network request
    return new Promise<void>(resolve => {
      setTimeout(() => {
        setData(
          Array.from({ length: 50 }, (_, i) => ({
            id: i,
            title: `Refreshed Item ${i}`,
          })),
        );
        resolve();
      }, 1500);
    });
  };

  return (
    <View style={styles.container}>
      <AnimatedHeaderFlatList
        data={data}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemText}>{item.title}</Text>
          </View>
        )}
        headerComponent={<Header />}
        filterComponent={<Filter />}
        onRefresh={handleRefresh}
        keyExtractor={item => item.id.toString()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    paddingHorizontal: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  filter: {
    height: 50,
    backgroundColor: 'white',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    paddingHorizontal: 15,
  },
  filterText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  filterOptions: {
    flexDirection: 'row',
  },
  filterOption: {
    marginRight: 15,
    fontSize: 14,
    color: '#333',
  },
  item: {
    backgroundColor: 'white',
    padding: 20,
    marginVertical: 8,
    marginHorizontal: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  itemText: {
    fontSize: 16,
  },
});

export default ExampleScreen;
