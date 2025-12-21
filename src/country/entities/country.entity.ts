import { User } from "../../users/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { City } from "./city.entity";

@Entity('countries')
export class Country {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column({ default: true })
    active!: boolean;

    //Relations
    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'created_by_id' })
    createdBy!: User;

    @Column({ name: 'created_by_id' })
    createdById!: number;

    @CreateDateColumn({ name: 'created_at' })
    createdAt!: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt!: Date;

    @OneToMany(() => City, (city) => city.country)
    cities!: City[];
}
