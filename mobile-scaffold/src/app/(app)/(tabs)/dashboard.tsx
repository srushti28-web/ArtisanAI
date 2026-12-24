
import { useCallback, useState } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { useRouter, useFocusEffect } from 'expo-router';

import { useAuth } from '@/features/auth/context/AuthContext';

import {
  getProducts,
  Product,
} from '@/features/products/services/product-mock';

export default function DashboardScreen() {
  const router = useRouter();
  const { artisan, logout } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      setError(null);

      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load inventory.'
      );
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Reload inventory whenever dashboard becomes active.
  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts])
  );

  async function handleLogout() {
    await logout();
    router.replace('/');
  }

  function handleRefresh() {
    setRefreshing(true);
    loadProducts();
  }

  const totalProducts = products.length;

  const totalUnits = products.reduce(
    (total, product) => total + product.quantity,
    0
  );

  const lowStockProducts = products.filter(
    product => product.quantity > 0 && product.quantity <= 5
  ).length;

  const outOfStockProducts = products.filter(
    product => product.quantity === 0
  ).length;

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#28634D" />
        <Text style={styles.loadingText}>
          Loading your dashboard...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor="#28634D"
        />
      }
    >
      {/* Header */}

      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.brand}>ArtisianAI</Text>

          <Text style={styles.welcome}>
            Welcome, {artisan?.full_name || 'Artisan'}!
          </Text>

          <Text style={styles.subtitle}>
            Here's your business overview.
          </Text>
        </View>

        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </View>

      {/* Add Product Action */}

      <Pressable
        style={styles.addProductButton}
        onPress={() => router.push('/add-product')}
      >
        <Text style={styles.addProductButtonText}>
          + Add New Product
        </Text>
      </Pressable>
      <Pressable
        style={styles.imageStudioButton}
        onPress={() => router.push('/image-studio')}
      >
        <Text style={styles.imageStudioButtonText}>
          ✨ Open AI Image Studio
        </Text>
        <Text style={styles.imageStudioDescription}>
          Enhance your product photos with AI
        </Text>
      </Pressable>

      {/* Error State */}

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>
            Unable to load inventory
          </Text>

          <Text style={styles.errorMessage}>
            {error}
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => {
              setIsLoading(true);
              loadProducts();
            }}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* Business Statistics */}

          <Text style={styles.sectionTitle}>
            Business Overview
          </Text>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Products</Text>
              <Text style={styles.statValue}>
                {totalProducts}
              </Text>
              <Text style={styles.statDescription}>
                Different products
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>
                Available Units
              </Text>
              <Text style={styles.statValue}>
                {totalUnits}
              </Text>
              <Text style={styles.statDescription}>
                Total inventory
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Low Stock</Text>
              <Text style={styles.statValue}>
                {lowStockProducts}
              </Text>
              <Text style={styles.statDescription}>
                5 units or fewer
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>
                Out of Stock
              </Text>
              <Text style={styles.statValue}>
                {outOfStockProducts}
              </Text>
              <Text style={styles.statDescription}>
                No available units
              </Text>
            </View>
          </View>

          {/* Product Inventory */}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Your Products
            </Text>

            <Text style={styles.productCount}>
              {totalProducts} items
            </Text>
          </View>

          {products.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                No products yet
              </Text>

              <Text style={styles.emptyMessage}>
                Add your first finished product to start
                managing your inventory.
              </Text>

              <Pressable
                style={styles.emptyAddButton}
                onPress={() => router.push('/add-product')}
              >
                <Text style={styles.emptyAddButtonText}>
                  Add Your First Product
                </Text>
              </Pressable>
            </View>
          ) : (
            products.slice(0, 5).map(product => (
              <View
                key={product.id}
                style={styles.productCard}
              >
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>
                    {product.product_name}
                  </Text>

                  <Text style={styles.productCategory}>
                    {product.category || 'Uncategorized'}
                  </Text>
                </View>

                <View style={styles.quantityContainer}>
                  <Text style={styles.quantity}>
                    {product.quantity}
                  </Text>

                  <Text style={styles.quantityLabel}>
                    Units
                  </Text>
                </View>
              </View>
            ))
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6EF',
  },

  content: {
    padding: 24,
    paddingTop: 55,
    paddingBottom: 40,
  },

  centerContainer: {
    flex: 1,
    backgroundColor: '#F8F6EF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    marginTop: 15,
    color: '#858176',
    fontSize: 15,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },

  headerInfo: {
    flex: 1,
    marginRight: 10,
  },

  brand: {
    color: '#28634D',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  welcome: {
    color: '#303A32',
    fontSize: 25,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#858176',
    fontSize: 14,
    marginTop: 8,
  },

  logoutButton: {
    backgroundColor: '#E9E6DC',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    marginTop: 5,
  },

  logoutText: {
    color: '#303A32',
    fontWeight: '600',
  },

  addProductButton: {
    backgroundColor: '#28634D',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 30,
  },

  addProductButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  sectionTitle: {
    color: '#303A32',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 16,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 32,
  },

  statCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#EEECE4',
  },

  statLabel: {
    color: '#858176',
    fontSize: 13,
    fontWeight: '500',
  },

  statValue: {
    color: '#28634D',
    fontSize: 29,
    fontWeight: 'bold',
    marginTop: 12,
  },

  statDescription: {
    color: '#858176',
    fontSize: 11,
    marginTop: 5,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  productCount: {
    color: '#858176',
    fontSize: 13,
    marginBottom: 16,
  },

  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 17,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEECE4',
  },

  productInfo: {
    flex: 1,
    marginRight: 10,
  },

  productName: {
    color: '#303A32',
    fontSize: 15,
    fontWeight: 'bold',
  },

  productCategory: {
    color: '#858176',
    fontSize: 12,
    marginTop: 5,
  },

  quantityContainer: {
    alignItems: 'center',
    minWidth: 55,
  },

  quantity: {
    color: '#28634D',
    fontSize: 20,
    fontWeight: 'bold',
  },

  quantityLabel: {
    color: '#858176',
    fontSize: 11,
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
  },

  emptyTitle: {
    color: '#303A32',
    fontSize: 17,
    fontWeight: 'bold',
  },

  emptyMessage: {
    color: '#858176',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
  },

  emptyAddButton: {
    backgroundColor: '#28634D',
    padding: 13,
    borderRadius: 10,
    marginTop: 20,
  },

  emptyAddButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  errorCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 14,
    marginBottom: 20,
  },

  errorTitle: {
    color: '#303A32',
    fontWeight: 'bold',
    fontSize: 17,
  },

  errorMessage: {
    color: '#858176',
    marginTop: 8,
  },

  retryButton: {
    backgroundColor: '#28634D',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },

  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  
  imageStudioButton: {
  backgroundColor: '#E9E6DC',
  padding: 17,
  borderRadius: 12,
  alignItems: 'center',
  marginBottom: 30,
  borderWidth: 1,
  borderColor: '#D8D3C5',
  },

  imageStudioButtonText: {
    color: '#28634D',
    fontSize: 16,
    fontWeight: 'bold',
  },

  imageStudioDescription: {
    color: '#858176',
    fontSize: 12,
    marginTop: 6,
  },
});
