package database

import (
	"context"
	"fmt"

	"github.com/afri-mall/inventory-service/internal/config"
	"github.com/redis/go-redis/v9"
)

// NewRedis creates a new Redis client
func NewRedis(cfg config.RedisConfig) *redis.Client {
	client := redis.NewClient(&redis.Options{
		Addr:     fmt.Sprintf("%s:%d", cfg.Host, cfg.Port),
		Password: cfg.Password,
		DB:       cfg.DB,
	})

	// Test connection
	ctx := context.Background()
	if err := client.Ping(ctx).Err(); err != nil {
		panic(fmt.Sprintf("failed to connect to Redis: %v", err))
	}

	return client
}
