import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePostDto } from './DTOs/create-post.dto';
import { UpdatePostDto } from './DTOs/update-post.dto';
import { Post } from './entities/post.entity';

@Injectable()
export class PostsService {
    constructor(
        @InjectRepository(Post)
        private postRepository: Repository<Post>,
    ) {}

    async create(createPostDto: CreatePostDto): Promise<Post> {
        const post = this.postRepository.create(createPostDto);
        return await this.postRepository.save(post);
    }

    async findAll(): Promise<Post[]> {
        return await this.postRepository.find();
    }

    async findOne(id: number): Promise<Post> {
        const post = await this.postRepository.findOne({ where: { id } });
        if (!post) {
            throw new NotFoundException(`Post with ID ${id} not found`);
        }
        return post;
    }

    async update(id: number, updatePostDto: UpdatePostDto): Promise<Post> {
        const post = await this.findOne(id);
        Object.assign(post, updatePostDto);
        return await this.postRepository.save(post);
    }

    async remove(id: number): Promise<void> {
        const post = await this.findOne(id);
        await this.postRepository.remove(post);
    }

    async findActive(): Promise<Post[]> {
        return await this.postRepository.find({ where: { isActive: true } });
    }

    async toggleStatus(id: number): Promise<Post> {
        const post = await this.findOne(id);
        post.isActive = !post.isActive;
        return await this.postRepository.save(post);
    }
}
