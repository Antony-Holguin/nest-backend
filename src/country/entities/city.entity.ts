import { User } from "../../users/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Country } from "./country.entity";
import { Parroquish } from "./parroquish.entity";

@Entity('cities')
export class City {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;



    //Relations
    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'created_by_id' })
    createdBy!: User;

    @Column({ name: 'created_by_id' })
    createdById!: number;

    //Country
    @ManyToOne(() => Country, { nullable: false })
    @JoinColumn({ name: 'country_id' })
    country!: Country;  // ← Objeto Country completo (NO countryId)
    @Column({ name: 'country_id' })
    countryId!: number;  // ← ID numérico (NO countryById)

    @Column({ default: true })
    active!: boolean;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @OneToMany(() => Parroquish, (parish) => parish.city)
    parishes!: Parroquish[];
}